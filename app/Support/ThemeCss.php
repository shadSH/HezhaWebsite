<?php

namespace App\Support;

/**
 * Turns the theme saved in the settings into CSS variables for the admin
 * panel and the website (see resources/css/app.css for the defaults).
 *
 * Stored shape: ['preset' => ?string, 'radius' => '0.625rem',
 *                'light' => [token => color], 'dark' => [token => color]]
 */
final class ThemeCss
{
    /** Every color token a theme can change. */
    public const TOKENS = [
        'background', 'foreground',
        'card', 'card-foreground',
        'popover', 'popover-foreground',
        'primary', 'primary-foreground',
        'secondary', 'secondary-foreground',
        'muted', 'muted-foreground',
        'accent', 'accent-foreground',
        'destructive', 'destructive-foreground',
        'border', 'input', 'ring',
        'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
        'sidebar', 'sidebar-foreground',
        'sidebar-primary', 'sidebar-primary-foreground',
        'sidebar-accent', 'sidebar-accent-foreground',
        'sidebar-border', 'sidebar-ring',
    ];

    /**
     * A CSS color in a form that cannot break out of a declaration:
     * #hex or a color function with numbers, units and plain words only.
     */
    private const COLOR = '/^(#[0-9a-f]{3,8}|(oklch|oklab|lch|lab|hsl|hsla|rgb|rgba)\([0-9a-z.%+\-\/,\s]{1,80}\))$/i';

    /** Corner radius between 0 and 2rem. */
    private const RADIUS = '/^(0|[01](\.\d{1,3})?|2(\.0{1,3})?)rem$/';

    public static function isColor(mixed $value): bool
    {
        return is_string($value) && preg_match(self::COLOR, trim($value)) === 1;
    }

    public static function isRadius(mixed $value): bool
    {
        return is_string($value) && preg_match(self::RADIUS, $value) === 1;
    }

    /**
     * CSS for a <style> element. "html:root" / "html.dark" are more specific
     * than the stylesheet's ":root" / ".dark", so the order of styles doesn't matter.
     *
     * @param  array<string, mixed>|null  $theme
     */
    public static function from(?array $theme): string
    {
        if (empty($theme)) {
            return '';
        }

        $light = self::declarations($theme['light'] ?? []);
        $dark = self::declarations($theme['dark'] ?? []);

        if (self::isRadius($theme['radius'] ?? null)) {
            $light .= '--radius:'.$theme['radius'].';';
        }

        return ($light !== '' ? "html:root{{$light}}" : '')
            .($dark !== '' ? "html.dark{{$dark}}" : '');
    }

    /**
     * @param  mixed  $colors
     */
    private static function declarations($colors): string
    {
        if (! is_array($colors)) {
            return '';
        }

        $css = '';

        foreach (self::TOKENS as $token) {
            // Checked again here so a bad value in the database can never reach the page.
            if (self::isColor($colors[$token] ?? null)) {
                $css .= "--{$token}:".trim($colors[$token]).';';
            }
        }

        return $css;
    }
}
