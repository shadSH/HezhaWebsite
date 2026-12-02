<?php

use Modules\System\AdminManagement\App\Models\Admin;

test('profile page is displayed with the admin layout', function (): void {
    $admin = Admin::factory()->create();

    $this->actingAs($admin)
        ->get('/system/account/profile')
        ->assertOk()
        ->assertViewIs('app')
        ->assertInertia(fn ($page) => $page->component('settings/profile'));
});

test('appearance page is displayed with the admin layout', function (): void {
    $this->actingAs(Admin::factory()->create())
        ->get('/system/account/appearance')
        ->assertOk()
        ->assertViewIs('app')
        ->assertInertia(fn ($page) => $page->component('settings/appearance'));
});

test('profile information can be updated', function (): void {
    $admin = Admin::factory()->create();

    $response = $this
        ->actingAs($admin)
        ->patch('/system/account/profile', [
            'name' => 'Test Admin',
            'email' => 'test@example.com',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/system/account/profile');

    $admin->refresh();

    expect($admin->name)->toBe('Test Admin');
    expect($admin->email)->toBe('test@example.com');
});

test('admin can delete their account', function (): void {
    $admin = Admin::factory()->create();

    $response = $this
        ->actingAs($admin)
        ->delete('/system/account/profile', [
            'password' => 'password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect('/');

    $this->assertGuest();
    expect($admin->fresh())->toBeNull();
});

test('the last active administrator can not delete their account', function (): void {
    $admin = superAdmin();

    $this->actingAs($admin)
        ->from('/system/account/profile')
        ->delete('/system/account/profile', ['password' => 'password'])
        ->assertSessionHasErrors('password')
        ->assertRedirect('/system/account/profile');

    expect($admin->fresh())->not->toBeNull();
});

test('correct password must be provided to delete account', function (): void {
    $admin = Admin::factory()->create();

    $response = $this
        ->actingAs($admin)
        ->from('/system/account/profile')
        ->delete('/system/account/profile', [
            'password' => 'wrong-password',
        ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect('/system/account/profile');

    expect($admin->fresh())->not->toBeNull();
});
