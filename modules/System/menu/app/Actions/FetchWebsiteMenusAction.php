<?php

namespace Modules\System\Menu\App\Actions;

use Modules\System\Category\App\Models\Category;
use Modules\System\Menu\App\Enums\MenuLocation;
use Modules\System\Menu\App\Models\Menu;
use Modules\System\Menu\App\Models\MenuItem;
use Modules\System\Menu\App\Support\MenuTree;

/**
 * Menus for the public website: active items only, in the current language,
 * as a nested tree. Uses three queries regardless of the menu size.
 */
class FetchWebsiteMenusAction
{
    /**
     * @return list<array<string, mixed>>
     */
    public function handle(MenuLocation $location): array
    {
        $menus = Menu::query()
            ->where('location', $location)
            ->with(['items' => fn ($query) => $query->where('status', 'active')])
            ->latest()
            ->get();

        // Category links are built from the category's current slug, so they
        // keep working if the link stored in the menu item is out of date.
        $categorySlugs = Category::query()
            ->whereIn('id', $menus->flatMap->items->where('type', 'category')->pluck('reference_id')->filter()->unique())
            ->pluck('slug', 'id');

        $locale = app()->getLocale();

        return $menus->map(fn (Menu $menu): array => [
            'id' => $menu->id,
            'name' => $menu->getTranslation('name', $locale),
            'location' => $location->value,
            'items' => MenuTree::build($menu->items, fn (MenuItem $item): array => [
                'id' => $item->id,
                'title' => $item->getTranslation('title', $locale),
                'url' => $item->type === 'category' && $categorySlugs->has($item->reference_id)
                    ? '/categories/'.$categorySlugs->get($item->reference_id)
                    : $item->url,
                'type' => $item->type,
                'icon' => $item->icon,
                'target' => $item->target ?? '_self',
            ]),
        ])->all();
    }
}
