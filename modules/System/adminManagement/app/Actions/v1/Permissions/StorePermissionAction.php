<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Permissions;

use Illuminate\Http\Request;
use Spatie\Permission\Models\Permission;

class StorePermissionAction
{
    public function handle(Request $request): Permission
    {
        return Permission::query()->create($request->validated());
    }
}
