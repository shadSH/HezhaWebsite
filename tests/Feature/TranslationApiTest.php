<?php

use App\Models\Translation;
use Illuminate\Support\Facades\Cache;

it('returns flattened active translations for a locale and namespace', function (): void {
    Translation::create([
        'namespace' => 'system',
        'key' => 'navigation.dashboard',
        'locale' => 'en',
        'value' => 'Dashboard',
    ]);
    Translation::create([
        'namespace' => 'system',
        'key' => 'categories.title',
        'locale' => 'en',
        'value' => 'Categories',
    ]);

    $response = $this->getJson('/api/translations/en/system');

    $response->assertSuccessful();
    $response->assertExactJson([
        'navigation.dashboard' => 'Dashboard',
        'categories.title' => 'Categories',
    ]);
});

it('excludes inactive translations', function (): void {
    Translation::create([
        'namespace' => 'system',
        'key' => 'navigation.dashboard',
        'locale' => 'en',
        'value' => 'Dashboard',
    ]);
    Translation::create([
        'namespace' => 'system',
        'key' => 'hidden.key',
        'locale' => 'en',
        'value' => 'Hidden',
        'is_active' => false,
    ]);

    $response = $this->getJson('/api/translations/en/system');

    $response->assertSuccessful();
    $response->assertExactJson([
        'navigation.dashboard' => 'Dashboard',
    ]);
});

it('isolates translations by locale and namespace', function (): void {
    Translation::create([
        'namespace' => 'system',
        'key' => 'navigation.dashboard',
        'locale' => 'ar',
        'value' => 'لوحة التحكم',
    ]);

    $response = $this->getJson('/api/translations/ar/system');

    $response->assertSuccessful();
    $response->assertExactJson([
        'navigation.dashboard' => 'لوحة التحكم',
    ]);

    $this->getJson('/api/translations/en/system')->assertExactJson([]);
});

it('only serves supported locales', function (): void {
    $this->getJson('/api/translations/fr/system')->assertNotFound();
    $this->getJson('/api/translations/en-US/system')->assertNotFound();
});

it('does not cache namespaces that do not exist', function (): void {
    $this->getJson('/api/translations/en/made-up-namespace')->assertExactJson([]);

    expect(Cache::has('translations:en:made-up-namespace'))->toBeFalse();
});

it('serves cached translations and refreshes them after an edit', function (): void {
    $translation = Translation::create([
        'namespace' => 'system',
        'key' => 'navigation.dashboard',
        'locale' => 'en',
        'value' => 'Dashboard',
    ]);

    $this->getJson('/api/translations/en/system')->assertExactJson(['navigation.dashboard' => 'Dashboard']);
    expect(Cache::has('translations:en:system'))->toBeTrue();

    $translation->update(['value' => 'Home']);

    $this->getJson('/api/translations/en/system')->assertExactJson(['navigation.dashboard' => 'Home']);
});
