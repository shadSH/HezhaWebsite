<?php

use App\Enum\PermissionTypes;

test('guests are redirected to the login page', function (): void {
    $this->get('/system/dashboard')->assertRedirect('/system/login');
});

test('admins with the permission can visit the dashboard', function (): void {
    $this->actingAs(adminWithPermissions([PermissionTypes::VIEW_DASHBOARD]));

    $this->get('/system/dashboard')
        ->assertOk()
        ->assertViewIs('app')
        ->assertInertia(fn ($page) => $page
            ->component('admin/dashboard')
            ->where('auth.permissions', [PermissionTypes::VIEW_DASHBOARD->value])
            ->missing('auth.user.password')
            ->missing('quote')
        );
});

test('admins without the permission can not visit the dashboard', function (): void {
    $this->actingAs(adminWithPermissions());

    $this->get('/system/dashboard')->assertForbidden();
});

test('the admin layout only receives admin routes and the website only website routes', function (): void {
    $this->actingAs(adminWithPermissions([PermissionTypes::VIEW_DASHBOARD]));

    $admin = $this->get('/system/dashboard')->getContent();
    expect($admin)->toContain('system.dashboard');

    $website = $this->get('/')->getContent();
    expect($website)->toContain('website.index')
        ->not->toContain('system.admins.index')
        ->not->toContain('system/translations');
});

test('moving between the admin panel and the website reloads the whole page', function (): void {
    $this->actingAs(adminWithPermissions([PermissionTypes::VIEW_DASHBOARD]));

    $adminVersion = $this->get('/system/dashboard')->viewData('page')['version'];

    // An Inertia visit from the admin bundle to a website page.
    $this->get('/', ['X-Inertia' => 'true', 'X-Inertia-Version' => $adminVersion])
        ->assertStatus(409)
        ->assertHeader('X-Inertia-Location', url('/'));

    // Visits inside the admin panel are normal Inertia responses.
    $this->get('/system/dashboard', ['X-Inertia' => 'true', 'X-Inertia-Version' => $adminVersion])
        ->assertOk()
        ->assertHeader('X-Inertia', 'true');
});
