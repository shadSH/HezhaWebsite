<?php

namespace Modules\System\Category\App\Actions\v1;

use App\Support\IndexQuery;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;
use Modules\System\Category\App\Models\Category;

class FetchCategoryAction
{
    /**
     * Top-level categories with their direct subcategories.
     */
    public function handle(Request $request): LengthAwarePaginator
    {
        return Category::query()
            ->with('children')
            ->whereNull('parent_id')
            ->applyFilters($request)
            ->applySort($request)
            ->paginate(IndexQuery::perPage($request))
            ->withQueryString();
    }
}
