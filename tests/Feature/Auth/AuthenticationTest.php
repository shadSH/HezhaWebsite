<?php

use App\Enum\PermissionTypes;
use App\Enum\Status;
use Illuminate\Support\Facades\Hash;
use Modules\System\AdminManagement\App\Models\Admin;

test('login screen can be rendered', function (): void {
    $this->get('/system/login')
        ->assertOk()
        ->assertViewIs('app')
        ->assertInertia(fn ($page) => $page->component('auth/login'));
});

test('admins can authenticate using the login screen', function (): void {
    $admin = adminWithPermissions([PermissionTypes::VIEW_DASHBOARD]);

    $response = $this->post('/system/login', [
        'email' => $admin->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('system.dashboard', absolute: false));
});

test('admins can not authenticate with invalid password', function (): void {
    $admin = Admin::factory()->create();

    $this->post('/system/login', [
        'email' => $admin->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('inactive admins can not authenticate', function (): void {
    $admin = Admin::factory()->inactive()->create();

    $this->post('/system/login', [
        'email' => $admin->email,
        'password' => 'password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('admins are logged out on their next request once deactivated', function (): void {
    $admin = adminWithPermissions([PermissionTypes::VIEW_DASHBOARD]);

    $this->actingAs($admin)->get('/system/dashboard')->assertOk();

    $admin->update(['status' => Status::INACTIVE]);

    $this->get('/system/dashboard')->assertRedirect(route('login'));
    $this->assertGuest();
});

test('other sessions end when the password is changed', function (): void {
    $admin = adminWithPermissions([PermissionTypes::VIEW_DASHBOARD]);

    $this->post('/system/login', ['email' => $admin->email, 'password' => 'password']);
    $this->get('/system/dashboard')->assertOk();

    // Changed from somewhere else (another device, or another admin).
    Admin::query()->whereKey($admin->id)->update(['password' => Hash::make('a-new-password')]);
    $this->app['auth']->forgetGuards(); // the next request loads the admin again

    $this->get('/system/dashboard')->assertRedirect(route('login'));
    $this->assertGuest();
});

test('admins can logout', function (): void {
    $admin = Admin::factory()->create();

    $response = $this->actingAs($admin)->post('/logout');

    $this->assertGuest();
    $response->assertRedirect('/');
});

test('the login page language switcher works for guests', function (): void {
    $this->from('/system/login')
        ->post('/language/switch', ['lang' => 'ar'])
        ->assertRedirect('/system/login');

    expect(session('locale'))->toBe('ar');

    $this->post('/language/switch', ['lang' => 'fr'])->assertSessionHasErrors('lang');
});

test('switching language saves the admin preference', function (): void {
    $admin = Admin::factory()->create();

    $this->actingAs($admin)->post('/language/switch', ['lang' => 'ku'])->assertRedirect();

    expect($admin->preferences()->value('language'))->toBe('ku');
});
