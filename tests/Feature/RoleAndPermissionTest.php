<?php

use App\Enum\PermissionTypes;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Permission;
use Modules\System\AdminManagement\App\Models\Role;

function roleManager(array $extra = []): Admin
{
    return adminWithPermissions([
        PermissionTypes::VIEW_ROLE,
        PermissionTypes::CREATE_ROLE,
        PermissionTypes::UPDATE_ROLE,
        PermissionTypes::DELETE_ROLE,
        PermissionTypes::ASSIGN_ROLE,
        ...$extra,
    ]);
}

it('renders the assign permissions page', function (): void {
    $this->actingAs(superAdmin());
    $role = Role::findOrCreate('editor', 'web');

    $this->get("/system/roles/{$role->id}/assign-permissions")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('roles/assign-permission')
            ->has('permissions.data')
            ->has('grantablePermissions')
        );
});

it('saves role permissions with a POST request', function (): void {
    $this->actingAs(superAdmin());
    $role = Role::findOrCreate('editor', 'web');
    $permission = Permission::findByName(PermissionTypes::VIEW_MENU->value);

    $this->post("/system/roles/{$role->id}/assign-permissions", ['permissions' => [$permission->id]])
        ->assertSessionHasNoErrors()
        ->assertRedirect('/system/roles');

    expect($role->fresh()->hasPermissionTo(PermissionTypes::VIEW_MENU->value))->toBeTrue();

    // An empty list removes every permission.
    $this->post("/system/roles/{$role->id}/assign-permissions", ['permissions' => []])
        ->assertSessionHasNoErrors();

    expect($role->fresh()->permissions)->toHaveCount(0);
});

it('rejects unknown permission ids with a validation error instead of a server error', function (): void {
    $this->actingAs(superAdmin());
    $role = Role::findOrCreate('editor', 'web');

    $this->post("/system/roles/{$role->id}/assign-permissions", ['permissions' => [999999]])
        ->assertSessionHasErrors('permissions.0');
});

it('does not let an admin grant permissions they do not have', function (): void {
    $manager = roleManager();
    $role = Role::findOrCreate('editor', 'web');
    $settings = Permission::findOrCreate(PermissionTypes::UPDATE_SETTING->value, 'web');

    // Their own role.
    $ownRole = $manager->roles->first();
    $this->actingAs($manager)
        ->post("/system/roles/{$ownRole->id}/assign-permissions", ['permissions' => [$settings->id]])
        ->assertSessionHasErrors('permissions.0');

    $this->post("/system/roles/{$role->id}/assign-permissions", ['permissions' => [$settings->id]])
        ->assertSessionHasErrors('permissions.0');

    expect($manager->fresh()->hasPermissionTo(PermissionTypes::UPDATE_SETTING->value))->toBeFalse();
});

it('does not let an admin change a role with more permissions than they have', function (): void {
    $manager = roleManager();
    $role = Role::findOrCreate('settings-team', 'web');
    $role->givePermissionTo(Permission::findOrCreate(PermissionTypes::UPDATE_SETTING->value, 'web'));

    $this->actingAs($manager);

    $this->get("/system/roles/{$role->id}/assign-permissions")->assertForbidden();
    $this->post("/system/roles/{$role->id}/assign-permissions", ['permissions' => []])->assertForbidden();
    $this->put("/system/roles/{$role->id}", ['name' => 'renamed'])->assertForbidden();
    $this->delete("/system/roles/{$role->id}")->assertForbidden();
});

it('protects the admin role', function (): void {
    $root = superAdmin();
    $adminRole = Role::findByName(Role::SUPER_ADMIN);

    $this->actingAs($root);

    $this->put("/system/roles/{$adminRole->id}", ['name' => 'renamed'])->assertSessionHas('error');
    $this->delete("/system/roles/{$adminRole->id}")->assertSessionHas('error');
    $this->post("/system/roles/{$adminRole->id}/assign-permissions", ['permissions' => []])->assertForbidden();

    expect(Role::findByName(Role::SUPER_ADMIN)->permissions)->toHaveCount(count(PermissionTypes::values()));
});

it('does not delete a role that admins still have', function (): void {
    $this->actingAs(superAdmin());
    $role = Role::findOrCreate('editor', 'web');
    Admin::factory()->create()->assignRole($role);

    $this->delete("/system/roles/{$role->id}")->assertSessionHas('error');
    expect(Role::query()->whereKey($role->id)->exists())->toBeTrue();

    $unused = Role::findOrCreate('unused', 'web');
    $this->delete("/system/roles/{$unused->id}")->assertSessionHas('success');
});

it('protects built-in permissions but allows custom ones to change', function (): void {
    $this->actingAs(superAdmin());
    $builtIn = Permission::findByName(PermissionTypes::VIEW_DASHBOARD->value);
    $custom = Permission::findOrCreate('export-report', 'web');

    $this->put("/system/permissions/{$builtIn->id}", ['name' => 'renamed'])->assertSessionHas('error');
    $this->delete("/system/permissions/{$builtIn->id}")->assertSessionHas('error');
    expect(Permission::query()->where('name', PermissionTypes::VIEW_DASHBOARD->value)->exists())->toBeTrue();

    $this->put("/system/permissions/{$custom->id}", ['name' => 'export-reports'])->assertSessionHas('success');
    $this->delete("/system/permissions/{$custom->id}")->assertSessionHas('success');
});

it('searches roles and permissions without a database error', function (): void {
    $this->actingAs(superAdmin());
    Role::findOrCreate('editor', 'web');

    $this->get('/system/roles?search=edit')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('roles.data', 1));

    $this->get('/system/permissions?search=dashboard')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('permissions.data', 1));
});
