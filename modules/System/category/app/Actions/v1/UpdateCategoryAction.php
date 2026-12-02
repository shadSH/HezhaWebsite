<?php

namespace Modules\System\Category\App\Actions\v1;

use Modules\System\Category\App\Models\Category;

class UpdateCategoryAction
{
    /**
     * The slug is set once when the category is created and kept afterwards,
     * so links to the category (menus, bookmarks, search engines) keep working
     * when its name is edited.
     *
     * @param  array{name: array<string, string>, parent_id?: int|null}  $data
     */
    public function handle(array $data, Category $category): Category
    {
        $category->update([
            'name' => $data['name'],
            'parent_id' => $data['parent_id'] ?? null,
        ]);

        return $category;
    }
}
