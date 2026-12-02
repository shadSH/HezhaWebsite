<?php

use Illuminate\Support\Facades\Hash;
use Modules\System\AdminManagement\App\Models\Admin;

test('password page is displayed with the admin layout', function (): void {
    $this->actingAs(Admin::factory()->create())
        ->get('/system/account/password')
        ->assertOk()
        ->assertViewIs('app')
        ->assertInertia(fn ($page) => $page->component('settings/password'));
});

test('password can be updated', function (): void {
    $admin = Admin::factory()->create();

    $response = $this
        ->actingAs($admin)
        ->from('/system/account/password')
        ->put('/system/account/password', [
            'current_password' => 'password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/system/account/password');

    expect(Hash::check('new-password', $admin->refresh()->password))->toBeTrue();

    // The current session stays logged in.
    $this->get('/system/account/password')->assertOk();
});

test('correct password must be provided to update password', function (): void {
    $admin = Admin::factory()->create();

    $response = $this
        ->actingAs($admin)
        ->from('/system/account/password')
        ->put('/system/account/password', [
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

    $response
        ->assertSessionHasErrors('current_password')
        ->assertRedirect('/system/account/password');
});
