<?php

namespace Modules\System\AdminManagement\App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use App\Support\IndexQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;
use Modules\System\AdminManagement\App\Actions\v1\Roles\DeleteRoleAction;
use Modules\System\AdminManagement\App\Actions\v1\Roles\StoreRoleAction;
use Modules\System\AdminManagement\App\Actions\v1\Roles\SyncRolePermissionsAction;
use Modules\System\AdminManagement\App\Actions\v1\Roles\UpdateRoleAction;
use Modules\System\AdminManagement\App\Http\Requests\v1\AssignPermissionsRequest;
use Modules\System\AdminManagement\App\Http\Requests\v1\StoreRoleRequest;
use Modules\System\AdminManagement\App\Http\Requests\v1\UpdateRoleRequest;
use Modules\System\AdminManagement\App\Http\Resources\v1\FetchPermissionResource;
use Modules\System\AdminManagement\App\Http\Resources\v1\FetchRoleResource;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Permission;
use Modules\System\AdminManagement\App\Models\Role;

class RoleController extends Controller
{
    public function index(Request $request): Response
    {
        $roles = Role::query()
            ->applyFilters($request)
            ->applySort($request)
            ->paginate(IndexQuery::perPage($request))
            ->withQueryString();

        return inertia('roles/index', [
            'roles' => FetchRoleResource::collection($roles),
            'filters' => IndexQuery::filters($request),
        ]);
    }

    public function store(StoreRoleRequest $request, StoreRoleAction $action): RedirectResponse
    {
        $action->handle($request);

        return redirect()->route('system.roles.index')
            ->with('success', 'Role created successfully.');
    }

    public function update(UpdateRoleRequest $request, Role $role, UpdateRoleAction $action): RedirectResponse
    {
        $this->authorizeRole($request, $role);

        if ($role->isProtected()) {
            return back()->with('error', __('The admin role cannot be renamed.'));
        }

        $action->handle($request, $role);

        return redirect()->route('system.roles.index')
            ->with('success', 'Role updated successfully.');
    }

    public function createAssignPermissions(Request $request, Role $role): Response|RedirectResponse
    {
        $this->authorizeRole($request, $role);

        if ($role->isProtected()) {
            return redirect()->route('system.roles.index')
                ->with('error', __('The admin role always has every permission.'));
        }

        /** @var Admin $actor */
        $actor = $request->user();
        $actorPermissions = $actor->permissionNames();

        $permissions = Permission::query()->orderBy('name')->get();

        return inertia('roles/assign-permission', [
            'role' => new FetchRoleResource($role),
            'permissions' => FetchPermissionResource::collection($permissions),
            'assignedPermissions' => $role->permissions()->pluck('id'),
            // Permissions the current admin may grant (the ones they hold).
            'grantablePermissions' => $permissions
                ->filter(fn (Permission $permission): bool => $actorPermissions->contains($permission->name))
                ->pluck('id')
                ->values(),
        ]);
    }

    public function storeAssignPermissions(AssignPermissionsRequest $request, Role $role, SyncRolePermissionsAction $action): RedirectResponse
    {
        $action->handle($role, $request->permissionIds());

        return redirect()->route('system.roles.index')
            ->with('success', 'Permissions updated successfully.');
    }

    public function destroy(Request $request, Role $role, DeleteRoleAction $action): RedirectResponse
    {
        $this->authorizeRole($request, $role);

        if ($role->isProtected()) {
            return back()->with('error', __('The admin role cannot be deleted.'));
        }

        if ($action->isAssigned($role)) {
            return back()->with('error', __('This role is still assigned to admins. Give them another role first.'));
        }

        $action->handle($role);

        return redirect()->route('system.roles.index')
            ->with('success', 'Role deleted successfully.');
    }

    /**
     * Admins may only change roles whose permissions they hold themselves.
     */
    private function authorizeRole(Request $request, Role $role): void
    {
        /** @var Admin $actor */
        $actor = $request->user();

        abort_unless($actor->canManageRole($role), 403, __('You cannot change a role that has permissions you do not have.'));
    }
}
