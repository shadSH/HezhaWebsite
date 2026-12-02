<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Permissions;

use Illuminate\Http\Request;
use Spatie\Permission\Models\Permission;

class UpdatePermissionAction
{
    public function handle(Request $request, Permission $permission): Permission
    {
        $permission->update($request->validated());

        return $permission;
    }
}
