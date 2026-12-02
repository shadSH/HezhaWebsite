<?php

namespace Modules\System\Category\App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use App\Support\IndexQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Inertia\Inertia;
use Inertia\Response;
use Modules\System\Category\App\Actions\v1\DeleteCategoryAction;
use Modules\System\Category\App\Actions\v1\FetchCategoryAction;
use Modules\System\Category\App\Actions\v1\StoreCategoryAction;
use Modules\System\Category\App\Actions\v1\UpdateCategoryAction;
use Modules\System\Category\App\Http\Requests\v1\StoreCategoryRequest;
use Modules\System\Category\App\Http\Requests\v1\UpdateCategoryRequest;
use Modules\System\Category\App\Http\Resources\v1\FetchCategoryResource;
use Modules\System\Category\App\Models\Category;

class CategoryController extends Controller
{
    public function index(Request $request): Response
    {
        $categories = Category::query()
            ->with('parent')
            ->applyFilters($request)
            ->applySort($request)
            ->paginate(IndexQuery::perPage($request))
            ->withQueryString();

        return Inertia::render('categories/index', [
            'categories' => FetchCategoryResource::collection($categories),
            'filters' => IndexQuery::filters($request),
        ]);
    }

    public function fetch(Request $request, FetchCategoryAction $action): AnonymousResourceCollection
    {
        return FetchCategoryResource::collection($action->handle($request));
    }

    public function store(StoreCategoryRequest $request, StoreCategoryAction $action): RedirectResponse
    {
        $action->handle($request->validated());

        return redirect()->route('system.categories.index')->with('success', 'Category created successfully.');
    }

    public function update(UpdateCategoryRequest $request, Category $category, UpdateCategoryAction $action): RedirectResponse
    {
        $action->handle($request->validated(), $category);

        return redirect()->route('system.categories.index')->with('success', 'Category updated successfully.');
    }

    public function destroy(Category $category, DeleteCategoryAction $action): RedirectResponse
    {
        if ($action->hasChildren($category)) {
            return back()->with('error', __('This category has subcategories. Move or delete them first.'));
        }

        $action->handle($category);

        return redirect()->route('system.categories.index')->with('success', 'Category deleted successfully.');
    }
}
