<?php

namespace Database\Seeders;

use App\Enum\PermissionTypes;
use Illuminate\Database\Seeder;
use Modules\System\AdminManagement\App\Models\Role;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // The super admin role always has every built-in permission.
        $admin = Role::findOrCreate(Role::SUPER_ADMIN, 'web');
        $admin->syncPermissions(PermissionTypes::values());

        $editor = Role::findOrCreate('editor', 'web');
        $editor->syncPermissions([
            PermissionTypes::VIEW_DASHBOARD->value,
            PermissionTypes::VIEW_USER->value,
        ]);
    }
}
