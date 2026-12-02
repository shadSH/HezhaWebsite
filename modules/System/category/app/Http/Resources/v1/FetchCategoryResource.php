<?php

namespace Modules\System\Category\App\Http\Resources\v1;

use App\Support\DisplayTime;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FetchCategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->getTranslations('name'),
            'slug' => $this->slug,
            // Only when eager loaded, so listing categories never runs one query per row.
            'parent' => $this->whenLoaded('parent', fn () => $this->parent ? [
                'id' => $this->parent->id,
                'name' => $this->parent->getTranslations('name'),
            ] : null),
            'children' => self::collection($this->whenLoaded('children')),
            'created_at' => DisplayTime::format($this->created_at),
        ];
    }
}
