<?php

namespace Modules\System\Menu\App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Support\IndexQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Modules\System\Category\App\Http\Resources\v1\FetchCategoryResource;
use Modules\System\Category\App\Models\Category;
use Modules\System\Menu\App\Actions\FetchWebsiteMenusAction;
use Modules\System\Menu\App\Actions\SyncMenuItemsAction;
use Modules\System\Menu\App\Enums\MenuLocation;
use Modules\System\Menu\App\Exceptions\StaleMenuException;
use Modules\System\Menu\App\Http\Requests\StoreMenuItemsRequest;
use Modules\System\Menu\App\Http\Requests\StoreMenuRequest;
use Modules\System\Menu\App\Http\Requests\UpdateMenuRequest;
use Modules\System\Menu\App\Http\Resources\FetchMenuResource;
use Modules\System\Menu\App\Models\Menu;
use Modules\System\Menu\App\Models\MenuItem;

class MenuController extends Controller
{
    public function index(Request $request): Response
    {
        $menus = Menu::query()
            ->applyFilters($request)
            ->applySort($request)
            ->paginate(IndexQuery::perPage($request))
            ->withQueryString();

        return Inertia::render('menu/index', [
            'menus' => FetchMenuResource::collection($menus),
            'filters' => IndexQuery::filters($request),
            'locations' => MenuLocation::options(),
        ]);
    }

    /**
     * Public: the menus of a location for the website,
     * e.g. /menus/fetch?location=footer (header when omitted).
     */
    public function fetchForWebsite(Request $request, FetchWebsiteMenusAction $action): JsonResponse
    {
        $location = MenuLocation::tryFrom($request->string('location', MenuLocation::HEADER->value)->value());

        if (! $location) {
            return response()->json([
                'message' => 'Unknown menu location. Use one of: '.implode(', ', MenuLocation::values()).'.',
            ], 422);
        }

        return response()->json(['data' => $action->handle($location)]);
    }

    public function store(StoreMenuRequest $request): RedirectResponse
    {
        Menu::create($request->validated());

        return redirect()
            ->route('system.menus.index')
            ->with('success', 'Menu created successfully.');
    }

    public function update(UpdateMenuRequest $request, Menu $menu): RedirectResponse
    {
        $data = $request->validated();

        $menu->update([
            'name' => $data['name'],
            'location' => $data['location'],
        ]);

        return redirect()
            ->route('system.menus.index')
            ->with('success', 'Menu updated successfully.');
    }

    public function destroy(Menu $menu): RedirectResponse
    {
        DB::transaction(function () use ($menu): void {
            $menu->items()->delete();
            $menu->delete();
        });

        return redirect()
            ->route('system.menus.index')
            ->with('success', 'Menu deleted successfully.');
    }

    public function manageItems(Menu $menu): Response
    {
        $menu->load('items');

        $categories = Category::query()->orderBy('id')->get();

        return Inertia::render('menu/items', [
            'menu' => new FetchMenuResource($menu),
            'categories' => FetchCategoryResource::collection($categories),
            'locations' => MenuLocation::options(),
            'maxDepth' => MenuItem::MAX_DEPTH,
        ]);
    }

    public function storeItem(StoreMenuItemsRequest $request, Menu $menu, SyncMenuItemsAction $action): RedirectResponse
    {
        try {
            $action->handle($menu, $request->validated('items'), $request->validated('version'));
        } catch (StaleMenuException $exception) {
            return back()->with('error', $exception->getMessage());
        }

        return back()->with('success', __('Menu items saved successfully.'));
    }
}
