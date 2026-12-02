<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Admins;

use Modules\System\AdminManagement\App\Models\Admin;

class DeleteAdminAction
{
    public function handle(Admin $admin): bool
    {
        // Roles and direct permissions are detached by spatie's model events,
        // user_preferences rows are removed by the foreign key cascade.
        return (bool) $admin->delete();
    }
}
