<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Roles;

use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;

class StoreRoleAction
{
    public function handle(Request $request): Role
    {
        return Role::query()->create($request->validated());
    }
}
