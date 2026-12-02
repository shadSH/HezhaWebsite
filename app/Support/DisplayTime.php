<?php

namespace App\Support;

use Carbon\CarbonInterface;
use Illuminate\Support\Arr;
use Modules\System\Settings\App\Support\SharedSettings;

/**
 * Dates are stored in UTC and shown in the time zone chosen in the settings.
 */
final class DisplayTime
{
    public static function timezone(): string
    {
        // Settings cached before the time zone existed have no "timezone" key.
        return Arr::get(SharedSettings::get(), 'timezone') ?: config('app.timezone');
    }

    public static function format(?CarbonInterface $date, string $format = 'Y-m-d H:i'): ?string
    {
        return $date?->copy()->setTimezone(self::timezone())->format($format);
    }
}
