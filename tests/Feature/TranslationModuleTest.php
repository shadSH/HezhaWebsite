<?php

use App\Models\Translation;
use Modules\System\AdminManagement\App\Models\Admin;
use Spatie\Permission\Models\Permission;

beforeEach(function (): void {
    $this->admin = Admin::factory()->create();
    $this->actingAs($this->admin);
});

it('requires authentication to access translations', function (): void {
    auth()->logout();

    $response = $this->get('/system/translations');

    $response->assertRedirect(route('login'));
});

it('requires view-translation permission to access translations index', function (): void {
    $response = $this->get('/system/translations');

    $response->assertForbidden();
});

it('allows users with view-translation permission to access translations', function (): void {
    $permission = Permission::create(['name' => 'view-translation', 'guard_name' => 'web']);
    $this->admin->givePermissionTo($permission);

    $response = $this->get('/system/translations');

    $response->assertSuccessful();
    $response->assertInertia(fn ($page) => $page->component('admin/translations/index')
        ->has('namespaces')
        ->has('entries')
        ->where('sourceLanguage', 'en')
        // Read-only without update-translation.
        ->where('canEdit', false)
    );
});

it('shows translations for the selected language and namespace on the index page', function (): void {
    Translation::create([
        'namespace' => 'system',
        'key' => 'navigation.dashboard',
        'locale' => 'en',
        'value' => 'Dashboard',
    ]);

    $permission = Permission::create(['name' => 'view-translation', 'guard_name' => 'web']);
    $this->admin->givePermissionTo($permission);

    $response = $this->get('/system/translations?language=en&file=system');

    $response->assertSuccessful();
    $response->assertInertia(fn ($page) => $page->component('admin/translations/index')
        ->where('selectedLanguage', 'en')
        ->where('selectedFile', 'system')
        ->where('entries', [['key' => 'navigation.dashboard', 'source' => 'Dashboard', 'value' => 'Dashboard']])
    );
});

it('shows each text next to its English original, with progress per language', function (): void {
    foreach ([
        ['en', 'navigation.dashboard', 'Dashboard'],
        ['en', 'menus.builder.added', '{{count}} item(s) added'],
        ['en', 'common.url', 'URL'],
        ['ar', 'navigation.dashboard', 'لوحة التحكم'],
        ['ar', 'common.url', 'URL'],
    ] as [$locale, $key, $value]) {
        Translation::create(['namespace' => 'system', 'key' => $key, 'locale' => $locale, 'value' => $value]);
    }

    $this->admin->givePermissionTo([
        Permission::create(['name' => 'view-translation', 'guard_name' => 'web']),
        Permission::create(['name' => 'update-translation', 'guard_name' => 'web']),
    ]);

    // Without a language in the URL, the first language that needs translating is opened.
    $this->get('/system/translations')
        ->assertInertia(fn ($page) => $page
            ->where('selectedLanguage', 'ar')
            ->where('canEdit', true)
            ->where('namespaces', [['name' => 'system', 'label' => 'Admin panel', 'total' => 3]])
            ->where('entries', [
                ['key' => 'navigation.dashboard', 'source' => 'Dashboard', 'value' => 'لوحة التحكم'],
                ['key' => 'menus.builder.added', 'source' => '{{count}} item(s) added', 'value' => ''],
                ['key' => 'common.url', 'source' => 'URL', 'value' => 'URL'],
            ])
            ->where('languages.1.code', 'ar')
            ->where('languages.1.translated', 2)
            ->where('languages.1.missing', 1)
            ->where('languages.1.same_as_source', 1)
            ->where('languages.2.code', 'ku')
            ->where('languages.2.missing', 3)
        );
});

it('ignores unknown languages and areas in the URL', function (): void {
    Translation::create(['namespace' => 'system', 'key' => 'a', 'locale' => 'en', 'value' => 'A']);
    $this->admin->givePermissionTo(Permission::create(['name' => 'view-translation', 'guard_name' => 'web']));

    $this->get('/system/translations?language=fr&file=nope')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('selectedLanguage', 'ar')
            ->where('selectedFile', 'system')
        );
});

it('shows an empty editor when nothing has been imported', function (): void {
    $this->admin->givePermissionTo(Permission::create(['name' => 'view-translation', 'guard_name' => 'web']));

    $this->get('/system/translations')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('namespaces', [])
            ->where('entries', [])
            ->where('selectedFile', null)
        );
});

it('requires update-translation permission to update translations', function (): void {
    $permission = Permission::create(['name' => 'view-translation', 'guard_name' => 'web']);
    $this->admin->givePermissionTo($permission);

    $response = $this->postJson('/system/translations/update', [
        'language' => 'en',
        'file' => 'system',
        'translations' => ['test.key' => 'Test Value'],
    ]);

    $response->assertForbidden();
});

it('allows users with update-translation permission to update translations', function (): void {
    $viewPermission = Permission::create(['name' => 'view-translation', 'guard_name' => 'web']);
    $updatePermission = Permission::create(['name' => 'update-translation', 'guard_name' => 'web']);
    $this->admin->givePermissionTo([$viewPermission, $updatePermission]);

    Translation::create(['namespace' => 'website', 'key' => 'test.key', 'locale' => 'en', 'value' => 'Old']);

    $response = $this->post(route('system.translations.update'), [
        'language' => 'ar',
        'file' => 'website',
        'translations' => ['test.key' => 'Test Value'],
    ]);

    // Back to the same language and file that was edited.
    $response->assertRedirect(route('system.translations.index', ['language' => 'ar', 'file' => 'website']));
    $response->assertSessionHas('success', 'Translations updated successfully');

    $this->assertDatabaseHas('translations', [
        'namespace' => 'website',
        'key' => 'test.key',
        'locale' => 'ar',
        'value' => 'Test Value',
        'source_value' => 'Old',
        'is_active' => true,
    ]);
});

it('rejects unknown keys, unsupported languages and non-text values', function (): void {
    $this->admin->givePermissionTo(Permission::create(['name' => 'update-translation', 'guard_name' => 'web']));
    Translation::create(['namespace' => 'system', 'key' => 'navigation.dashboard', 'locale' => 'en', 'value' => 'Dashboard']);

    $this->postJson('/system/translations/update', [
        'language' => 'en',
        'file' => 'system',
        'translations' => ['made.up' => 'x'],
    ])->assertJsonValidationErrors('translations');

    $this->postJson('/system/translations/update', [
        'language' => 'fr',
        'file' => 'unknown-namespace',
        'translations' => ['navigation.dashboard' => 'x'],
    ])->assertJsonValidationErrors(['language', 'file']);

    $this->postJson('/system/translations/update', [
        'language' => 'en',
        'file' => 'system',
        'translations' => ['navigation.dashboard' => ['nested' => 'array']],
    ])->assertJsonValidationErrors('translations');

    expect(Translation::query()->count())->toBe(1);
});

it('only writes the values that changed', function (): void {
    $this->admin->givePermissionTo(Permission::create(['name' => 'update-translation', 'guard_name' => 'web']));
    $unchanged = Translation::create(['namespace' => 'system', 'key' => 'a', 'locale' => 'en', 'value' => 'Same']);
    Translation::create(['namespace' => 'system', 'key' => 'b', 'locale' => 'en', 'value' => 'Before']);

    $this->travel(1)->minutes();

    $this->post(route('system.translations.update'), [
        'language' => 'en',
        'file' => 'system',
        'translations' => ['a' => 'Same', 'b' => 'After'],
    ])->assertSessionHasNoErrors();

    expect($unchanged->fresh()->updated_at->equalTo($unchanged->updated_at))->toBeTrue()
        ->and(Translation::query()->where('key', 'b')->value('value'))->toBe('After');
});

it('validates required fields for translation update', function (): void {
    $viewPermission = Permission::create(['name' => 'view-translation', 'guard_name' => 'web']);
    $updatePermission = Permission::create(['name' => 'update-translation', 'guard_name' => 'web']);
    $this->admin->givePermissionTo([$viewPermission, $updatePermission]);

    $response = $this->postJson('/system/translations/update', []);

    $response->assertStatus(422);
    $response->assertJsonValidationErrors(['language', 'file', 'translations']);
});
