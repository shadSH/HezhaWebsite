<?php

namespace Modules\System\AdminManagement\App\Http\Controllers\v1;

use App\Enum\Status;
use App\Http\Controllers\Controller;
use App\Support\IndexQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Modules\System\AdminManagement\App\Actions\v1\Admins\DeleteAdminAction;
use Modules\System\AdminManagement\App\Actions\v1\Admins\StoreAdminAction;
use Modules\System\AdminManagement\App\Actions\v1\Admins\UpdateAdminAction;
use Modules\System\AdminManagement\App\Http\Requests\v1\StoreAdminRequest;
use Modules\System\AdminManagement\App\Http\Requests\v1\UpdateAdminRequest;
use Modules\System\AdminManagement\App\Http\Resources\v1\FetchAdminResource;
use Modules\System\AdminManagement\App\Http\Resources\v1\FetchRoleResource;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Role;

class AdminController extends Controller
{
    public function index(Request $request): Response
    {
        /** @var Admin $actor */
        $actor = $request->user();

        $admins = Admin::query()
            ->with(['roles.permissions', 'permissions'])
            ->applyFilters($request)
            ->applySort($request)
            ->paginate(IndexQuery::perPage($request))
            ->withQueryString();

        // Only offer the roles this admin is allowed to hand out.
        $roles = Role::query()
            ->with('permissions')
            ->orderBy('name')
            ->get()
            ->filter(fn (Role $role): bool => $actor->canManageRole($role))
            ->values();

        return Inertia::render('admins/index', [
            'admins' => FetchAdminResource::collection($admins),
            'roles' => FetchRoleResource::collection($roles),
            'filters' => IndexQuery::filters($request),
        ]);
    }

    public function store(StoreAdminRequest $request, StoreAdminAction $action): RedirectResponse
    {
        $action->handle($request->validated());

        return redirect()->route('system.admins.index')->with('success', 'Admin created successfully.');
    }

    public function update(UpdateAdminRequest $request, Admin $admin, UpdateAdminAction $action): RedirectResponse
    {
        $action->handle($request->validated(), $admin, $request->user());

        return redirect()->route('system.admins.index')->with('success', 'Admin updated successfully.');
    }

    public function toggleStatus(Request $request, Admin $admin): RedirectResponse
    {
        /** @var Admin $actor */
        $actor = $request->user();

        abort_unless($actor->canManageAdmin($admin), 403);

        if ($actor->is($admin)) {
            return back()->with('error', __('You cannot change your own status.'));
        }

        $deactivating = $admin->status === Status::ACTIVE;

        if ($deactivating && $admin->isLastActiveSuperAdmin()) {
            return back()->with('error', __('This is the last active administrator and cannot be deactivated.'));
        }

        $admin->status = $deactivating ? Status::INACTIVE : Status::ACTIVE;

        if ($deactivating) {
            // Existing sessions are ended by the EnsureAdminIsActive middleware;
            // this also stops their "remember me" cookie from logging them back in.
            $admin->setRememberToken(Str::random(60));
        }

        $admin->save();

        return back()->with('success', 'Admin status updated.');
    }

    public function destroy(Request $request, Admin $admin, DeleteAdminAction $action): RedirectResponse
    {
        /** @var Admin $actor */
        $actor = $request->user();

        abort_unless($actor->canManageAdmin($admin), 403);

        if ($actor->is($admin)) {
            return back()->with('error', __('You cannot delete your own account from here.'));
        }

        if ($admin->isLastActiveSuperAdmin()) {
            return back()->with('error', __('This is the last active administrator and cannot be deleted.'));
        }

        $action->handle($admin);

        return redirect()->route('system.admins.index')->with('success', 'Admin deleted successfully.');
    }
}
