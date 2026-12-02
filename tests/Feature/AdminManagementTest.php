<?php

use App\Enum\PermissionTypes;
use App\Enum\Status;
use Illuminate\Support\Facades\Schema;
use Modules\System\AdminManagement\App\Actions\v1\Admins\UpdateAdminAction;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Role;

function adminManager(): Admin
{
    return adminWithPermissions([
        PermissionTypes::VIEW_USER,
        PermissionTypes::CREATE_USER,
        PermissionTypes::UPDATE_USER,
        PermissionTypes::DELETE_USER,
    ]);
}

it('lists admins with their spatie role', function (): void {
    $this->actingAs(superAdmin(['name' => 'Root']));

    $this->get('/system/admins')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admins/index')
            ->where('admins.data.0.role.name', Role::SUPER_ADMIN)
            ->where('admins.data.0.is_self', true)
            ->has('filters')
        );
});

it('searches admins by name and email without a database error', function (): void {
    $this->actingAs(superAdmin(['name' => 'Root']));
    Admin::factory()->create(['name' => 'Alice Smith', 'email' => 'alice@example.com']);
    Admin::factory()->create(['name' => 'Bob Jones', 'email' => 'bob@example.com']);

    $this->get('/system/admins?search=ALICE')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('admins.data', 1)
            ->where('admins.data.0.email', 'alice@example.com')
        );

    $this->get('/system/admins?search=bob@ex')
        ->assertInertia(fn ($page) => $page->has('admins.data', 1));
});

it('treats % and _ in the search box as plain characters', function (): void {
    $this->actingAs(superAdmin(['name' => 'Root']));
    Admin::factory()->create(['name' => 'Alice']);

    $this->get('/system/admins?search=%25%25')
        ->assertInertia(fn ($page) => $page->has('admins.data', 0));
});

it('limits the page size to 100', function (): void {
    $this->actingAs(superAdmin());

    $this->get('/system/admins?per_page=1000000')
        ->assertInertia(fn ($page) => $page
            ->where('admins.meta.per_page', 100)
            ->where('filters.per_page', 100)
        );
});

it('sorts admins on the server and ignores unknown sort columns', function (): void {
    $this->actingAs(superAdmin(['name' => 'Mike']));
    Admin::factory()->create(['name' => 'Zed']);
    Admin::factory()->create(['name' => 'Anna']);

    $this->get('/system/admins?sort=name&direction=asc')
        ->assertInertia(fn ($page) => $page
            ->where('admins.data.0.name', 'Anna')
            ->where('admins.data.2.name', 'Zed')
        );

    $this->get('/system/admins?sort=password&direction=asc')->assertOk();
});

it('only offers roles the admin is allowed to assign', function (): void {
    $manager = adminManager();
    superAdmin();

    $this->actingAs($manager)
        ->get('/system/admins')
        ->assertInertia(fn ($page) => $page
            ->where('roles.data', fn ($roles) => collect($roles)->pluck('name')->doesntContain(Role::SUPER_ADMIN))
        );
});

it('creates an admin with a role the creator holds', function (): void {
    $this->actingAs(superAdmin());
    $editor = Role::findOrCreate('editor', 'web');

    $this->post('/system/admins', [
        'name' => 'New Admin',
        'email' => 'NEW@Example.com',
        'role_id' => $editor->id,
        'password' => 'secret-pass',
        'password_confirmation' => 'secret-pass',
    ])->assertSessionHasNoErrors()->assertRedirect('/system/admins');

    $admin = Admin::query()->where('email', 'new@example.com')->firstOrFail();

    expect($admin->hasRole('editor'))->toBeTrue();
});

it('does not let an admin hand out a role with more permissions than they have', function (): void {
    $manager = adminManager();
    $superRole = superAdmin()->roles->first();

    $this->actingAs($manager)
        ->post('/system/admins', [
            'name' => 'Sneaky',
            'email' => 'sneaky@example.com',
            'role_id' => $superRole->id,
            'password' => 'secret-pass',
            'password_confirmation' => 'secret-pass',
        ])
        ->assertSessionHasErrors('role_id');

    expect(Admin::query()->where('email', 'sneaky@example.com')->exists())->toBeFalse();

    // Not even to themselves.
    $this->put("/system/admins/{$manager->id}", [
        'name' => $manager->name,
        'email' => $manager->email,
        'role_id' => $superRole->id,
    ])->assertSessionHasErrors('role_id');

    expect($manager->fresh()->isSuperAdmin())->toBeFalse();
});

it('does not let an admin edit an admin with more permissions', function (): void {
    $manager = adminManager();
    $root = superAdmin();

    $this->actingAs($manager)
        ->put("/system/admins/{$root->id}", [
            'name' => 'Hacked',
            'email' => 'attacker@example.com',
            'role_id' => $manager->roles->first()->id,
            'password' => 'taken-over',
            'password_confirmation' => 'taken-over',
        ])
        ->assertForbidden();

    expect($root->fresh()->email)->not->toBe('attacker@example.com');

    $this->post("/system/admins/{$root->id}/toggle-status")->assertForbidden();
    $this->delete("/system/admins/{$root->id}")->assertForbidden();
});

it('protects the last active administrator and the current admin', function (): void {
    $root = superAdmin();
    $other = superAdmin();
    $other->update(['status' => Status::INACTIVE]);

    $this->actingAs($root);

    // Own account.
    $this->post("/system/admins/{$root->id}/toggle-status")->assertSessionHas('error');
    $this->delete("/system/admins/{$root->id}")->assertSessionHas('error');

    // Role of the last active administrator can not be removed.
    $editor = Role::findOrCreate('editor', 'web');
    $this->put("/system/admins/{$root->id}", [
        'name' => $root->name,
        'email' => $root->email,
        'role_id' => $editor->id,
    ])->assertSessionHasErrors('role_id');

    expect($root->fresh()->status)->toBe(Status::ACTIVE)
        ->and($root->fresh()->isSuperAdmin())->toBeTrue();
});

it('deactivates an admin and rotates their remember token', function (): void {
    $this->actingAs(superAdmin());
    $target = adminWithPermissions([PermissionTypes::VIEW_DASHBOARD]);
    $target->forceFill(['remember_token' => 'old-token'])->save();

    $this->post("/system/admins/{$target->id}/toggle-status")->assertSessionHas('success');

    $target->refresh();
    expect($target->status)->toBe(Status::INACTIVE)
        ->and($target->remember_token)->not->toBe('old-token');
});

it('keeps the current session when admins change their own password here', function (): void {
    $root = superAdmin();
    $this->post('/system/login', ['email' => $root->email, 'password' => 'password']);

    $this->put("/system/admins/{$root->id}", [
        'name' => $root->name,
        'email' => $root->email,
        'role_id' => $root->roles->first()->id,
        'password' => 'brand-new-pass',
        'password_confirmation' => 'brand-new-pass',
    ])->assertSessionHasNoErrors();

    $this->app['auth']->forgetGuards();

    $this->get('/system/admins')->assertOk();
});

it('ends the sessions of an admin whose password another admin changed', function (): void {
    $target = adminWithPermissions([PermissionTypes::VIEW_DASHBOARD]);
    $this->post('/system/login', ['email' => $target->email, 'password' => 'password']);
    $this->get('/system/dashboard')->assertOk();

    // Another admin resets the password (same code path as the admin form).
    app(UpdateAdminAction::class)->handle([
        'name' => $target->name,
        'email' => $target->email,
        'role_id' => $target->roles->first()->id,
        'password' => 'reset-by-admin',
    ], $target->fresh(), superAdmin());

    $this->app['auth']->forgetGuards();

    $this->get('/system/dashboard')->assertRedirect(route('login'));
});

it('stores roles only in spatie tables', function (): void {
    expect(Schema::hasColumn('admins', 'role_id'))->toBeFalse();
});
