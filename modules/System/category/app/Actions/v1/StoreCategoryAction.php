<?php

namespace Modules\System\Category\App\Actions\v1;

use Modules\System\Category\App\Models\Category;

class StoreCategoryAction
{
    /**
     * @param  array{name: array<string, string>, parent_id?: int|null}  $data
     */
    public function handle(array $data): Category
    {
        return Category::create([
            'name' => $data['name'],
            'slug' => Category::uniqueSlug($data['name']['en']),
            'parent_id' => $data['parent_id'] ?? null,
        ]);
    }
}
