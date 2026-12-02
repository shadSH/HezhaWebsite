<?php

use Database\Seeders\DatabaseSeeder;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Role;

it('seeds admins that can log in with the local password', function (): void {
    config(['app.seed_admin_password' => null]);

    $this->seed(DatabaseSeeder::class);

    $admin = Admin::query()->where('email', 'admin@demo.com')->sole();
    expect($admin->hasRole(Role::SUPER_ADMIN))->toBeTrue();

    $this->post('/system/login', ['email' => 'admin@demo.com', 'password' => '12345678'])
        ->assertRedirect(route('system.dashboard', absolute: false));

    $this->assertAuthenticatedAs($admin);
});

it('uses SEED_ADMIN_PASSWORD when it is set', function (): void {
    config(['app.seed_admin_password' => 'from-env-123']);

    $this->seed(DatabaseSeeder::class);

    $this->post('/system/login', ['email' => 'editor@demo.com', 'password' => 'from-env-123']);

    $this->assertAuthenticated();
});
