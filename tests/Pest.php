<?php

use App\Enum\PermissionTypes;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Role;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

/**
 * An active admin (password "password") whose only permissions are the given
 * ones, granted through a role of their own.
 *
 * @param  array<int, string|PermissionTypes>  $permissions
 * @param  array<string, mixed>  $attributes
 */
function adminWithPermissions(array $permissions = [], array $attributes = []): Admin
{
    $names = array_map(
        fn (string|PermissionTypes $permission): string => $permission instanceof PermissionTypes ? $permission->value : $permission,
        $permissions,
    );

    $admin = Admin::factory()->create($attributes);

    if ($names !== []) {
        foreach ($names as $name) {
            Permission::findOrCreate($name, 'web');
        }

        $role = Role::findOrCreate('role-'.Str::lower(Str::random(8)), 'web');
        $role->syncPermissions($names);
        $admin->assignRole($role);
    }

    return $admin->fresh();
}

/**
 * An active admin with the protected "admin" role, which holds every permission.
 *
 * @param  array<string, mixed>  $attributes
 */
function superAdmin(array $attributes = []): Admin
{
    foreach (PermissionTypes::values() as $name) {
        Permission::findOrCreate($name, 'web');
    }

    $role = Role::findOrCreate(Role::SUPER_ADMIN, 'web');
    $role->syncPermissions(PermissionTypes::values());

    $admin = Admin::factory()->create($attributes);
    $admin->assignRole($role);

    return $admin->fresh();
}
