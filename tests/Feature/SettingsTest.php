<?php

use App\Enum\PermissionTypes;
use App\Support\DisplayTime;
use App\Support\ThemeCss;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\Settings\App\Models\Settings;
use Modules\System\Settings\App\Models\SocialMedia;
use Modules\System\Settings\App\Support\SharedSettings;

beforeEach(function (): void {
    Settings::factory()->create([
        'web_name' => ['en' => 'Old name'],
        'web_title' => ['en' => 'Title'],
        'web_description' => ['en' => 'Description'],
        'timezone' => 'UTC',
    ]);
});

function settingsManager(): Admin
{
    return adminWithPermissions([PermissionTypes::VIEW_SETTING, PermissionTypes::UPDATE_SETTING]);
}

function generalPayload(array $overrides = []): array
{
    return [
        'web_name' => ['en' => 'New name', 'ar' => 'اسم', 'ku' => ''],
        'web_title' => ['en' => 'Title'],
        'web_description' => ['en' => 'Description'],
        'timezone' => 'Asia/Baghdad',
        ...$overrides,
    ];
}

it('requires the settings permissions', function (): void {
    $this->actingAs(adminWithPermissions());

    $this->get('/system/settings')->assertForbidden();
    $this->get('/system/settings/social')->assertForbidden();
    $this->put('/system/settings/general', generalPayload())->assertForbidden();

    expect(Settings::query()->first()->getTranslation('web_name', 'en'))->toBe('Old name');
});

it('opens each section of the settings page', function (string $section): void {
    $this->actingAs(settingsManager());

    $this->get("/system/settings/{$section}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('settings/index')
            ->where('section', $section)
            ->has('siteSettings.timezone')
            ->has('platforms')
            // The layout's shared "settings" prop is not overwritten by the page.
            ->has('settings.web_name')
        );
})->with(['general', 'branding', 'theme', 'social', 'about']);

it('opens the general section by default with the time zone list', function (): void {
    $this->actingAs(settingsManager());

    $this->get('/system/settings')
        ->assertInertia(fn ($page) => $page
            ->where('section', 'general')
            ->where('timezones', fn ($zones) => collect($zones)->contains(
                fn ($zone) => $zone['value'] === 'Asia/Baghdad' && $zone['label'] === '(UTC+03:00) Asia/Baghdad'
            ))
        );

    $this->get('/system/settings/unknown')->assertNotFound();
});

it('saves the general section with the time zone', function (): void {
    $this->actingAs(settingsManager());

    $this->put('/system/settings/general', generalPayload())
        ->assertSessionHasNoErrors()
        ->assertRedirect('/system/settings/general');

    $settings = Settings::query()->first();

    expect($settings->timezone)->toBe('Asia/Baghdad')
        ->and($settings->getTranslations('web_name'))->toBe(['en' => 'New name', 'ar' => 'اسم'])
        ->and(SharedSettings::get()['timezone'])->toBe('Asia/Baghdad')
        ->and(SharedSettings::get()['web_name']['en'])->toBe('New name');
});

it('validates the general section', function (): void {
    $this->actingAs(settingsManager());

    $this->put('/system/settings/general', generalPayload([
        'web_name' => ['en' => ''],
        'timezone' => 'Mars/Olympus',
    ]))->assertSessionHasErrors(['web_name.en', 'timezone']);
});

it('only saves the section that was submitted', function (): void {
    $this->actingAs(settingsManager());

    $this->put('/system/settings/about', [
        'about_title' => ['en' => 'About us', 'ar' => 'من نحن'],
        'about_content' => ['en' => "We build things.\n\nFor you."],
    ])->assertSessionHasNoErrors();

    $settings = Settings::query()->first();

    expect($settings->getTranslation('about_title', 'ar'))->toBe('من نحن')
        ->and($settings->getTranslation('about_content', 'en'))->toBe("We build things.\n\nFor you.")
        // The general section was not touched.
        ->and($settings->getTranslation('web_name', 'en'))->toBe('Old name');
});

it('saves social media links in the given order', function (): void {
    $this->actingAs(settingsManager());
    $old = SocialMedia::query()->create(['platform' => 'facebook', 'url' => 'https://facebook.com/old', 'is_active' => true, 'sort_order' => 0]);

    $this->put('/system/settings/social', [
        'social_media' => [
            ['platform' => 'instagram', 'url' => 'https://instagram.com/us', 'is_active' => true],
            ['id' => $old->id, 'platform' => 'facebook', 'url' => 'https://facebook.com/us', 'is_active' => false],
        ],
    ])->assertSessionHasNoErrors();

    expect(SocialMedia::query()->ordered()->get(['platform', 'url', 'is_active', 'sort_order'])->toArray())->toBe([
        ['platform' => 'instagram', 'url' => 'https://instagram.com/us', 'is_active' => true, 'sort_order' => 0],
        ['platform' => 'facebook', 'url' => 'https://facebook.com/us', 'is_active' => false, 'sort_order' => 1],
    ]);

    // Removing every link works too.
    $this->put('/system/settings/social', ['social_media' => []])->assertSessionHasNoErrors();
    expect(SocialMedia::query()->count())->toBe(0);
});

it('only accepts web links and known platforms for social media', function (): void {
    $this->actingAs(settingsManager());

    $this->put('/system/settings/social', [
        'social_media' => [
            ['platform' => 'x', 'url' => 'javascript://%0Aalert(1)'],
            ['platform' => 'myspace', 'url' => 'https://myspace.com/us'],
        ],
    ])->assertSessionHasErrors(['social_media.0.url', 'social_media.1.platform']);

    expect(SocialMedia::query()->count())->toBe(0);
});

it('uploads, replaces and removes the logo', function (): void {
    Storage::fake('public');
    $this->actingAs(settingsManager());

    // Sent as POST + _method=PUT, like the page does for file uploads.
    $this->post('/system/settings/branding', [
        '_method' => 'PUT',
        'logo' => UploadedFile::fake()->image('logo.png', 300, 300),
    ])->assertSessionHasNoErrors();

    expect(Settings::query()->first()->getMedia('logo'))->toHaveCount(1)
        ->and(SharedSettings::get()['logo'])->not->toBeNull();

    $this->post('/system/settings/branding', ['_method' => 'PUT', 'remove_logo' => '1'])
        ->assertSessionHasNoErrors();

    expect(Settings::query()->first()->getMedia('logo'))->toHaveCount(0)
        ->and(SharedSettings::get()['logo'])->toBeNull();

    $this->post('/system/settings/branding', [
        '_method' => 'PUT',
        'logo' => UploadedFile::fake()->create('logo.svg', 10, 'image/svg+xml'),
    ])->assertSessionHasErrors('logo');
});

it('shows dates in the chosen time zone and filters by days in that time zone', function (): void {
    $this->actingAs(superAdmin(['name' => 'Root']));
    Settings::query()->first()->update(['timezone' => 'Asia/Baghdad']); // UTC+3
    SharedSettings::forget();

    // 22:30 UTC on 1 December is 01:30 on 2 December in Baghdad.
    $admin = Admin::factory()->create(['name' => 'Night owl', 'created_at' => '2026-12-01 22:30:00']);

    expect(DisplayTime::format($admin->created_at))->toBe('2026-12-02 01:30');

    $this->get('/system/admins?search=night&date_from=2026-12-02&date_to=2026-12-02')
        ->assertInertia(fn ($page) => $page
            ->has('admins.data', 1)
            ->where('admins.data.0.created_at', '2026-12-02 01:30')
        );

    $this->get('/system/admins?search=night&date_from=2026-12-01&date_to=2026-12-01')
        ->assertInertia(fn ($page) => $page->has('admins.data', 0));
});

function themePayload(array $light = [], array $dark = []): array
{
    return [
        'theme' => [
            'preset' => 'ocean',
            'radius' => '0.75rem',
            'light' => ['primary' => 'oklch(0.546 0.245 262.881)', 'primary-foreground' => '#ffffff', ...$light],
            'dark' => ['primary' => 'oklch(0.623 0.214 259.815)', 'border' => 'oklch(1 0 0 / 10%)', ...$dark],
        ],
    ];
}

it('saves a theme and applies it to every page', function (): void {
    $this->actingAs(settingsManager());

    $this->put('/system/settings/theme', themePayload())->assertSessionHasNoErrors();

    expect(Settings::query()->first()->theme['preset'])->toBe('ocean')
        ->and(SharedSettings::get()['theme_css'])->toBe(
            'html:root{--primary:oklch(0.546 0.245 262.881);--primary-foreground:#ffffff;--radius:0.75rem;}'
            .'html.dark{--primary:oklch(0.623 0.214 259.815);--border:oklch(1 0 0 / 10%);}'
        );

    // Rendered into the <head> of the admin panel and the website.
    $this->get('/system/settings/theme')->assertSee('<style id="app-theme">html:root{--primary:oklch(0.546 0.245 262.881);', false);
    $this->get('/')->assertSee('html.dark{--primary:oklch(0.623 0.214 259.815);', false);

    // Back to the built-in theme.
    $this->put('/system/settings/theme', ['theme' => null])->assertSessionHasNoErrors();
    expect(Settings::query()->first()->theme)->toBeNull()
        ->and(SharedSettings::get()['theme_css'])->toBe('');
});

it('rejects theme values that are not plain colors', function (array $light, string $reason): void {
    $this->actingAs(settingsManager());

    $this->put('/system/settings/theme', themePayload($light))
        ->assertSessionHasErrors('theme.light');

    expect(Settings::query()->first()->theme)->toBeNull();
})->with([
    [['primary' => 'red;}</style><script>alert(1)</script>'], 'breaks out of the style element'],
    [['primary' => 'oklch(0.5 0.1 200); background: url(x)'], 'adds another declaration'],
    [['primary' => 'url(javascript:alert(1))'], 'not a color'],
    [['primary' => 'var(--evil)'], 'not a color'],
    [['made-up-token' => '#ffffff'], 'unknown token'],
]);

it('validates the corner radius', function (): void {
    $this->actingAs(settingsManager());

    $payload = themePayload();
    $payload['theme']['radius'] = '9rem';

    $this->put('/system/settings/theme', $payload)->assertSessionHasErrors('theme.radius');
});

it('never outputs an invalid color that is already in the database', function (): void {
    expect(ThemeCss::from([
        'radius' => '1rem;}body{display:none',
        'light' => ['primary' => '#000;}body{display:none', 'secondary' => '#eeeeee', 'unknown' => '#fff'],
        'dark' => [],
    ]))->toBe('html:root{--secondary:#eeeeee;}');
});
