<?php

namespace Modules\System\Menu\App\Support;

use Illuminate\Support\Collection;
use Modules\System\Menu\App\Models\MenuItem;

/**
 * Builds a nested menu from a flat list of items that are already loaded,
 * so rendering a menu costs one query no matter how deep it is.
 */
final class MenuTree
{
    /**
     * @param  Collection<int, MenuItem>  $items
     * @param  callable(MenuItem): array<string, mixed>  $format
     * @return list<array<string, mixed>>
     */
    public static function build(Collection $items, callable $format): array
    {
        $ids = $items->pluck('id')->flip();

        // Items whose parent is missing from the list (deleted, or filtered out
        // as inactive) are dropped together with their children.
        $byParent = $items
            ->sortBy([['order', 'asc'], ['id', 'asc']])
            ->groupBy(fn (MenuItem $item) => $item->parent_id === null ? 'root' : $item->parent_id);

        $walk = function (int|string $parentKey) use (&$walk, $byParent, $format, $ids): array {
            if ($parentKey !== 'root' && ! $ids->has($parentKey)) {
                return [];
            }

            return $byParent->get($parentKey, collect())
                ->map(fn (MenuItem $item): array => [
                    ...$format($item),
                    'children' => $walk($item->id),
                ])
                ->values()
                ->all();
        };

        return $walk('root');
    }
}
