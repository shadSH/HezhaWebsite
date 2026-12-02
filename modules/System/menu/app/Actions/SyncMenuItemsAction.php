<?php

namespace Modules\System\Menu\App\Actions;

use Illuminate\Support\Facades\DB;
use Modules\System\Menu\App\Exceptions\StaleMenuException;
use Modules\System\Menu\App\Models\Menu;
use Modules\System\Menu\App\Models\MenuItem;

/**
 * Saves the menu builder: updates existing items in place (ids stay stable),
 * creates new ones and deletes the ones that were removed.
 */
class SyncMenuItemsAction
{
    /**
     * @param  list<array<string, mixed>>  $items  Validated by StoreMenuItemsRequest.
     * @param  string|null  $version  The menu's updated_at when the editor was opened.
     *
     * @throws StaleMenuException when someone else saved the menu in the meantime.
     */
    public function handle(Menu $menu, array $items, ?string $version): void
    {
        // Keep the order the items were sent in (validated() may reorder keys).
        ksort($items);
        $items = array_values($items);

        DB::transaction(function () use ($menu, $items, $version): void {
            // Lock the menu row so two saves of the same menu run one after the other.
            $current = Menu::query()->whereKey($menu->getKey())->lockForUpdate()->firstOrFail();

            if ($version !== null && $current->updated_at?->toISOString() !== $version) {
                throw new StaleMenuException;
            }

            $existing = $current->items()->get()->keyBy('id');

            /** @var array<string, MenuItem> $saved */
            $saved = [];

            foreach ($items as $index => $item) {
                $model = $existing->get($item['id']) ?? new MenuItem(['menu_id' => $current->getKey()]);

                $model->fill([
                    'title' => array_filter($item['title'], fn ($value) => filled($value)),
                    'url' => $item['url'] ?? null,
                    'type' => $item['type'],
                    'reference_id' => $item['reference_id'] ?? null,
                    'icon' => $item['icon'] ?? null,
                    'target' => $item['target'] ?? '_self',
                    'order' => $item['order'] ?? $index,
                    'status' => $item['status'] ?? 'active',
                ]);

                $model->save();

                $saved[(string) $item['id']] = $model;
            }

            // Second pass: every item now has a real id, so parents can be linked.
            foreach ($items as $item) {
                $parentKey = isset($item['parent_id']) ? (string) $item['parent_id'] : null;

                $model = $saved[(string) $item['id']];
                $model->parent_id = $parentKey !== null ? $saved[$parentKey]->getKey() : null;
                $model->save(); // no query when nothing changed
            }

            $current->items()
                ->whereNotIn('id', collect($saved)->map->getKey()->values())
                ->delete();

            $current->touch();
        });
    }
}
