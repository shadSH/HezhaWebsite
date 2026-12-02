<?php

namespace Modules\System\Category\App\Actions\v1;

use Modules\System\Category\App\Models\Category;

class DeleteCategoryAction
{
    public function handle(Category $category): bool
    {
        return (bool) $category->delete();
    }

    /**
     * Categories with subcategories cannot be deleted (the database would
     * reject it); the admin has to move or delete the subcategories first.
     */
    public function hasChildren(Category $category): bool
    {
        return $category->children()->exists();
    }
}
