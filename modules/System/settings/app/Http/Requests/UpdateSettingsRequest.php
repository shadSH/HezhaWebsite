<?php

namespace Modules\System\Settings\App\Http\Requests;

use App\Rules\ThemeColors;
use App\Support\ThemeCss;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\System\Settings\App\Enums\SettingsSection;
use Modules\System\Settings\App\Models\SocialMedia;

/**
 * Validates one section of the settings screen (see SettingsSection).
 */
class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function section(): SettingsSection
    {
        return SettingsSection::from($this->route('section'));
    }

    public function rules(): array
    {
        return match ($this->section()) {
            SettingsSection::GENERAL => [
                ...$this->translated('web_name', 255, requireEnglish: true),
                ...$this->translated('web_title', 255, requireEnglish: true),
                ...$this->translated('web_description', 1000, requireEnglish: true),
                'timezone' => ['required', 'string', 'timezone:all'],
            ],

            SettingsSection::BRANDING => [
                'logo' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:2048'],
                'remove_logo' => ['boolean'],
            ],

            SettingsSection::THEME => [
                // null resets to the built-in theme.
                'theme' => ['nullable', 'array'],
                'theme.preset' => ['nullable', 'string', 'max:50', 'regex:/^[a-z0-9-]+$/'],
                'theme.radius' => ['required_with:theme', 'string', function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! ThemeCss::isRadius($value)) {
                        $fail(__('The corner radius must be between 0rem and 2rem.'));
                    }
                }],
                'theme.light' => ['required_with:theme', 'array', new ThemeColors],
                'theme.dark' => ['required_with:theme', 'array', new ThemeColors],
            ],

            SettingsSection::SOCIAL => [
                'social_media' => ['present', 'array', 'max:20'],
                'social_media.*.id' => ['nullable', 'integer', Rule::exists('social_media', 'id')],
                'social_media.*.platform' => ['required', 'string', Rule::in(array_keys(SocialMedia::PLATFORMS))],
                // Only web links: blocks javascript:, data: and other schemes.
                'social_media.*.url' => ['required', 'url:http,https', 'max:255'],
                'social_media.*.is_active' => ['boolean'],
            ],

            SettingsSection::ABOUT => [
                ...$this->translated('about_title', 255),
                ...$this->translated('about_content', 20000),
            ],
        };
    }

    public function attributes(): array
    {
        $attributes = [];

        foreach (['web_name' => 'website name', 'web_title' => 'title', 'web_description' => 'description', 'about_title' => 'title', 'about_content' => 'content'] as $field => $label) {
            foreach (['en' => 'English', 'ar' => 'Arabic', 'ku' => 'Kurdish'] as $locale => $language) {
                $attributes["{$field}.{$locale}"] = __(':language :field', ['language' => $language, 'field' => $label]);
            }
        }

        return $attributes + [
            'social_media.*.url' => __('link'),
            'social_media.*.platform' => __('platform'),
        ];
    }

    /**
     * Rules for a field with one value per language.
     *
     * @return array<string, array<int, string>>
     */
    private function translated(string $field, int $max, bool $requireEnglish = false): array
    {
        $rules = [$field => [$requireEnglish ? 'required' : 'nullable', 'array']];

        foreach (config('app.supported_locales') as $locale) {
            $required = $requireEnglish && $locale === 'en' ? 'required' : 'nullable';
            $rules["{$field}.{$locale}"] = [$required, 'string', "max:{$max}"];
        }

        return $rules;
    }
}
