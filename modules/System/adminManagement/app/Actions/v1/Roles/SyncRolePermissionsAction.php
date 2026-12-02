<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Roles;

use Modules\System\AdminManagement\App\Models\Permission;
use Modules\System\AdminManagement\App\Models\Role;

class SyncRolePermissionsAction
{
    /**
     * @param  list<int>  $permissionIds  Already validated to exist.
     */
    public function handle(Role $role, array $permissionIds): Role
    {
        return $role->syncPermissions(
            Permission::query()->whereIn('id', $permissionIds)->get()
        );
    }
}
