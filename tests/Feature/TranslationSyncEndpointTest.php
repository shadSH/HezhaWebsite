<?php

use App\Models\Translation;
use Illuminate\Support\Facades\File;
use Modules\System\AdminManagement\App\Models\Admin;
use Spatie\Permission\Models\Permission;

beforeEach(function (): void {
    $this->admin = Admin::factory()->create();
    $this->actingAs($this->admin);

    $this->namespace = 'pest_sync_endpoint';
    $this->enFile = public_path("locales/en/{$this->namespace}.json");

    File::ensureDirectoryExists(public_path('locales/en'));
    File::put($this->enFile, json_encode([
        'navigation' => ['dashboard' => 'Dashboard'],
        'categories' => ['title' => 'Categories'],
    ]));
});

afterEach(function (): void {
    File::delete($this->enFile);
});

it('requires update-translation permission to sync', function (): void {
    $response = $this->post(route('system.translations.sync'));

    $response->assertForbidden();
});

it('imports missing keys without overwriting existing database values', function (): void {
    Translation::create([
        'namespace' => $this->namespace,
        'key' => 'navigation.dashboard',
        'locale' => 'en',
        'value' => 'Edited in DB',
    ]);

    $permission = Permission::create(['name' => 'update-translation', 'guard_name' => 'web']);
    $this->admin->givePermissionTo($permission);

    $response = $this->post(route('system.translations.sync'));

    $response->assertSessionHas('success');

    $this->assertDatabaseHas('translations', [
        'namespace' => $this->namespace,
        'key' => 'navigation.dashboard',
        'locale' => 'en',
        'value' => 'Edited in DB',
    ]);

    $this->assertDatabaseHas('translations', [
        'namespace' => $this->namespace,
        'key' => 'categories.title',
        'locale' => 'en',
        'value' => 'Categories',
        'is_active' => true,
    ]);
});

it('reports when there are no new keys to import', function (): void {
    $permission = Permission::create(['name' => 'update-translation', 'guard_name' => 'web']);
    $this->admin->givePermissionTo($permission);

    $this->post(route('system.translations.sync'))->assertSessionHas('success');

    $countAfterFirst = Translation::query()->where('namespace', $this->namespace)->count();

    $this->post(route('system.translations.sync'))->assertSessionHas('success');

    $countAfterSecond = Translation::query()->where('namespace', $this->namespace)->count();

    expect($countAfterSecond)->toBe($countAfterFirst);
});
