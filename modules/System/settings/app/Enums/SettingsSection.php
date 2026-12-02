<?php

namespace Modules\System\Settings\App\Enums;

/**
 * The pages of the settings screen. Each one is shown and saved on its own;
 * add a case (plus its rules, action and React component) for a new section.
 */
enum SettingsSection: string
{
    case GENERAL = 'general';
    case BRANDING = 'branding';
    case THEME = 'theme';
    case SOCIAL = 'social';
    case ABOUT = 'about';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
