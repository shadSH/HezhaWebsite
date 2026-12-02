<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Roles;

use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;

class UpdateRoleAction
{
    public function handle(Request $request, Role $role): Role
    {
        $role->update($request->validated());

        return $role;
    }
}
