<?php

namespace Modules\System\Settings\App\Support;

use App\Support\ThemeCss;
use Illuminate\Support\Facades\Cache;
use Modules\System\Settings\App\Models\Settings;
use Modules\System\Settings\App\Models\SocialMedia;

/**
 * The site settings every page needs (name, title, logo, social links).
 *
 * They are read on every request by the Blade layouts and the Inertia shared
 * props, so they are cached and only rebuilt after the settings change.
 */
class SharedSettings
{
    private const CACHE_KEY = 'settings.shared';

    /**
     * @return array{
     *     web_name: array<string, string>,
     *     web_title: array<string, string>,
     *     web_description: array<string, string>,
     *     timezone: string,
     *     theme_css: string,
     *     logo: array{url: string, thumb_url: string, name: string}|null,
     *     social_media: array<int, array<string, mixed>>
     * }
     */
    public static function get(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, static fn (): array => self::build());
    }

    public static function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    private static function build(): array
    {
        $settings = Settings::query()->withMediaRelations()->first();

        if (! $settings) {
            return [
                'web_name' => [],
                'web_title' => [],
                'web_description' => [],
                'timezone' => config('app.timezone'),
                'theme_css' => '',
                'logo' => null,
                'social_media' => [],
            ];
        }

        $logo = $settings->getFirstMedia('logo');

        return [
            'web_name' => $settings->getTranslations('web_name'),
            'web_title' => $settings->getTranslations('web_title'),
            'web_description' => $settings->getTranslations('web_description'),
            'timezone' => $settings->timezone ?: config('app.timezone'),
            // CSS variables of the theme chosen in the settings (empty = built-in theme).
            'theme_css' => ThemeCss::from($settings->theme),
            'logo' => $logo
                ? [
                    'url' => $logo->getUrl(),
                    'thumb_url' => $logo->getUrl('thumb'),
                    'name' => $logo->name,
                ]
                : null,
            'social_media' => SocialMedia::query()
                ->active()
                ->ordered()
                ->get(['id', 'platform', 'url', 'icon', 'is_active', 'sort_order'])
                ->toArray(),
        ];
    }
}
