<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Permissions;

use Spatie\Permission\Models\Permission;

class DeletePermissionAction
{
    public function handle(Permission $permission): bool
    {
        return $permission->delete();
    }
}
