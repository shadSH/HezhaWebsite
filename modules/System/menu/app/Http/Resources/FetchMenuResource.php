<?php

namespace Modules\System\Menu\App\Http\Resources;

use App\Support\DisplayTime;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\System\Menu\App\Models\MenuItem;
use Modules\System\Menu\App\Support\MenuTree;

class FetchMenuResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->getTranslations('name'),
            'location' => $this->location?->value,
            // Only when the items were eager loaded (the menu builder page);
            // the menus list does not need them.
            'items' => $this->whenLoaded('items', fn (): array => MenuTree::build(
                $this->items,
                fn (MenuItem $item): array => [
                    'id' => $item->id,
                    'menu_id' => $item->menu_id,
                    'parent_id' => $item->parent_id,
                    'title' => $item->getTranslations('title'),
                    'url' => $item->url,
                    'type' => $item->type,
                    'reference_id' => $item->reference_id,
                    'icon' => $item->icon,
                    'target' => $item->target ?? '_self',
                    'order' => $item->order,
                    'status' => $item->status ?? 'active',
                ],
            )),
            'created_at' => DisplayTime::format($this->created_at),
            // Sent back when saving items to detect concurrent edits.
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
