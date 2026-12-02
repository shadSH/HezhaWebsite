<?php

namespace Modules\System\AdminManagement\App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use App\Support\IndexQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\System\AdminManagement\App\Actions\v1\Permissions\DeletePermissionAction;
use Modules\System\AdminManagement\App\Actions\v1\Permissions\StorePermissionAction;
use Modules\System\AdminManagement\App\Actions\v1\Permissions\UpdatePermissionAction;
use Modules\System\AdminManagement\App\Http\Requests\v1\StorePermissionRequest;
use Modules\System\AdminManagement\App\Http\Requests\v1\UpdatePermissionRequest;
use Modules\System\AdminManagement\App\Http\Resources\v1\FetchPermissionResource;
use Modules\System\AdminManagement\App\Models\Permission;

class PermissionController extends Controller
{
    public function index(Request $request): Response
    {
        $permissions = Permission::query()
            ->applyFilters($request)
            ->applySort($request)
            ->paginate(IndexQuery::perPage($request))
            ->withQueryString();

        return Inertia::render('permissions/index', [
            'permissions' => FetchPermissionResource::collection($permissions),
            'filters' => IndexQuery::filters($request),
        ]);
    }

    public function store(StorePermissionRequest $request, StorePermissionAction $action): RedirectResponse
    {
        $action->handle($request);

        return redirect()->route('system.permissions.index')
            ->with('success', 'Permission created successfully.');
    }

    public function update(UpdatePermissionRequest $request, Permission $permission, UpdatePermissionAction $action): RedirectResponse
    {
        if ($permission->isBuiltIn()) {
            return back()->with('error', __('Built-in permissions cannot be renamed.'));
        }

        $action->handle($request, $permission);

        return redirect()->route('system.permissions.index')
            ->with('success', 'Permission updated successfully.');
    }

    public function destroy(Permission $permission, DeletePermissionAction $action): RedirectResponse
    {
        if ($permission->isBuiltIn()) {
            return back()->with('error', __('Built-in permissions cannot be deleted.'));
        }

        $action->handle($permission);

        return redirect()->route('system.permissions.index')
            ->with('success', 'Permission deleted successfully.');
    }
}
