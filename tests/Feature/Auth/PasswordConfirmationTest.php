<?php

use Modules\System\AdminManagement\App\Models\Admin;

test('confirm password screen can be rendered', function (): void {
    $admin = Admin::factory()->create();

    $this->actingAs($admin)
        ->get('/system/confirm-password')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('auth/confirm-password'));
});

test('password can be confirmed', function (): void {
    $admin = Admin::factory()->create();

    $response = $this->actingAs($admin)->post('/system/confirm-password', [
        'password' => 'password',
    ]);

    $response->assertRedirect(route('system.dashboard', absolute: false));
    $response->assertSessionHasNoErrors();
});

test('password is not confirmed with invalid password', function (): void {
    $admin = Admin::factory()->create();

    $response = $this->actingAs($admin)->post('/system/confirm-password', [
        'password' => 'wrong-password',
    ]);

    $response->assertSessionHasErrors();
});
