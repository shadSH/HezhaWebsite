<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Roles;

use Illuminate\Support\Facades\DB;
use Modules\System\AdminManagement\App\Models\Role;

class DeleteRoleAction
{
    public function handle(Role $role): bool
    {
        return (bool) $role->delete();
    }

    /**
     * Whether any admin still has this role (deleting it would silently
     * strip their permissions).
     */
    public function isAssigned(Role $role): bool
    {
        return DB::table(config('permission.table_names.model_has_roles'))
            ->where(config('permission.column_names.role_pivot_key') ?? 'role_id', $role->getKey())
            ->exists();
    }
}
