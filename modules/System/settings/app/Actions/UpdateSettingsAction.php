<?php

namespace Modules\System\Settings\App\Actions;

use App\Services\MediaUploadService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Modules\System\Settings\App\Enums\SettingsSection;
use Modules\System\Settings\App\Models\Settings;
use Modules\System\Settings\App\Models\SocialMedia;
use Modules\System\Settings\App\Support\SharedSettings;

/**
 * Saves one section of the settings screen.
 */
class UpdateSettingsAction
{
    public function __construct(protected MediaUploadService $mediaUploadService) {}

    /**
     * @param  array<string, mixed>  $data  Validated by UpdateSettingsRequest.
     */
    public function handle(SettingsSection $section, array $data, ?UploadedFile $logo = null): Settings
    {
        $settings = DB::transaction(function () use ($section, $data, $logo): Settings {
            $settings = Settings::query()->withMediaRelations()->lockForUpdate()->firstOrFail();

            match ($section) {
                SettingsSection::GENERAL => $settings->update([
                    'web_name' => $this->filled($data['web_name']),
                    'web_title' => $this->filled($data['web_title']),
                    'web_description' => $this->filled($data['web_description']),
                    'timezone' => $data['timezone'],
                ]),
                SettingsSection::BRANDING => $this->updateLogo($settings, $logo, (bool) ($data['remove_logo'] ?? false)),
                SettingsSection::THEME => $settings->update(['theme' => $this->theme($data['theme'] ?? null)]),
                SettingsSection::SOCIAL => $this->syncSocialMedia($data['social_media']),
                SettingsSection::ABOUT => $settings->update([
                    'about_title' => $this->filled($data['about_title'] ?? []),
                    'about_content' => $this->filled($data['about_content'] ?? []),
                ]),
            };

            return $settings;
        });

        SharedSettings::forget();

        return $settings;
    }

    private function updateLogo(Settings $settings, ?UploadedFile $logo, bool $remove): void
    {
        if ($logo) {
            $this->mediaUploadService->upload(
                model: $settings,
                files: $logo,
                collection: 'logo',
                replace: true,
                baseFilename: 'logo',
            );

            return;
        }

        if ($remove) {
            $settings->clearMediaCollection('logo');
        }
    }

    /**
     * Make the social_media table match the submitted list, in its order.
     *
     * @param  array<int, array<string, mixed>>  $links
     */
    private function syncSocialMedia(array $links): void
    {
        // validated() can rebuild the list out of order (items with an id
        // first), so restore the order the admin chose.
        ksort($links);

        $keptIds = collect($links)->pluck('id')->filter()->all();

        SocialMedia::query()->whereNotIn('id', $keptIds)->delete();

        foreach (array_values($links) as $order => $link) {
            $attributes = [
                'platform' => $link['platform'],
                'url' => $link['url'],
                'icon' => $link['platform'],
                'is_active' => $link['is_active'] ?? true,
                'sort_order' => $order,
            ];

            if (! empty($link['id'])) {
                SocialMedia::query()->whereKey($link['id'])->update($attributes);
            } else {
                SocialMedia::query()->create($attributes);
            }
        }
    }

    /**
     * Keep only the known parts of the theme (validated already).
     *
     * @param  array<string, mixed>|null  $theme
     * @return array<string, mixed>|null
     */
    private function theme(?array $theme): ?array
    {
        if ($theme === null) {
            return null;
        }

        return [
            'preset' => $theme['preset'] ?? null,
            'radius' => $theme['radius'],
            'light' => array_map('trim', $theme['light']),
            'dark' => array_map('trim', $theme['dark']),
        ];
    }

    /**
     * Drop empty languages so the website falls back to English for them.
     *
     * @param  array<string, string|null>  $values
     * @return array<string, string>
     */
    private function filled(array $values): array
    {
        return array_filter($values, fn ($value) => filled($value));
    }
}
