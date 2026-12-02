<?php

namespace Modules\System\Menu\App\Enums;

/**
 * Where a menu is shown on the website. The admin picks one of these
 * instead of typing a location, so the website can ask for them by key.
 */
enum MenuLocation: string
{
    case HEADER = 'header';
    case TOP_NAVBAR = 'top_navbar';
    case FOOTER = 'footer';
    case SIDEBAR = 'sidebar';

    /**
     * English label; the admin panel translates it with "menus.locations.{value}".
     */
    public function label(): string
    {
        return match ($this) {
            self::HEADER => 'Header',
            self::TOP_NAVBAR => 'Top navbar',
            self::FOOTER => 'Footer',
            self::SIDEBAR => 'Sidebar',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Options for the location select.
     *
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $location): array => ['value' => $location->value, 'label' => $location->label()],
            self::cases(),
        );
    }
}
