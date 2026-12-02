<?php

use App\Models\Translation;
use Illuminate\Support\Facades\File;

beforeEach(function (): void {
    $this->namespace = 'pest_sync_fixture';

    $this->enFile = public_path("locales/en/{$this->namespace}.json");
    $this->kuFile = public_path("locales/ku/{$this->namespace}.json");

    File::ensureDirectoryExists(public_path('locales/en'));
    File::ensureDirectoryExists(public_path('locales/ku'));

    File::put($this->enFile, json_encode([
        'navigation' => ['dashboard' => 'Dashboard'],
        'categories' => ['title' => 'Categories'],
    ]));

    File::put($this->kuFile, json_encode([
        'navigation' => ['dashboard' => 'داشبۆرد'],
    ]));
});

afterEach(function (): void {
    File::delete([$this->enFile, $this->kuFile]);
});

it('creates database records from json files', function (): void {
    $this->artisan('translations:sync-json')->assertSuccessful();

    $this->assertDatabaseHas('translations', [
        'namespace' => $this->namespace,
        'key' => 'navigation.dashboard',
        'locale' => 'en',
        'value' => 'Dashboard',
        'is_active' => true,
    ]);

    $this->assertDatabaseHas('translations', [
        'namespace' => $this->namespace,
        'key' => 'categories.title',
        'locale' => 'en',
        'value' => 'Categories',
    ]);
});

it('stores the english value as the source reference for other locales', function (): void {
    $this->artisan('translations:sync-json')->assertSuccessful();

    $this->assertDatabaseHas('translations', [
        'namespace' => $this->namespace,
        'key' => 'navigation.dashboard',
        'locale' => 'ku',
        'value' => 'داشبۆرد',
        'source_value' => 'Dashboard',
    ]);
});

it('is idempotent and does not duplicate entries', function (): void {
    $this->artisan('translations:sync-json')->assertSuccessful();
    $this->artisan('translations:sync-json')->assertSuccessful();

    $count = Translation::query()
        ->where('namespace', $this->namespace)
        ->where('key', 'navigation.dashboard')
        ->where('locale', 'en')
        ->count();

    expect($count)->toBe(1);
});

it('keeps values edited in the admin panel unless --force is used', function (): void {
    $this->artisan('translations:sync-json')->assertSuccessful();

    Translation::query()
        ->where(['namespace' => $this->namespace, 'key' => 'navigation.dashboard', 'locale' => 'en'])
        ->update(['value' => 'Edited in admin']);

    $this->artisan('translations:sync-json')->assertSuccessful();

    expect(Translation::query()
        ->where(['namespace' => $this->namespace, 'key' => 'navigation.dashboard', 'locale' => 'en'])
        ->value('value'))->toBe('Edited in admin');

    $this->artisan('translations:sync-json', ['--force' => true, '--no-interaction' => true])->assertSuccessful();

    expect(Translation::query()
        ->where(['namespace' => $this->namespace, 'key' => 'navigation.dashboard', 'locale' => 'en'])
        ->value('value'))->toBe('Dashboard');
});
