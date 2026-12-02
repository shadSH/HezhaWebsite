<?php

namespace App\Support;

use DateTimeZone;
use Illuminate\Support\Carbon;

/**
 * Time zone options for the settings screen, e.g. "(UTC+03:00) Asia/Baghdad".
 */
final class Timezones
{
    /**
     * @return list<array{value: string, label: string, offset: int}>
     */
    public static function options(): array
    {
        $now = Carbon::now();

        return collect(DateTimeZone::listIdentifiers())
            ->map(function (string $timezone) use ($now): array {
                $offset = $now->copy()->setTimezone($timezone)->getOffset();

                return [
                    'value' => $timezone,
                    'label' => sprintf('(UTC%s) %s', self::formatOffset($offset), str_replace('_', ' ', $timezone)),
                    'offset' => $offset,
                ];
            })
            ->sortBy([['offset', 'asc'], ['value', 'asc']])
            ->values()
            ->all();
    }

    private static function formatOffset(int $seconds): string
    {
        $sign = $seconds < 0 ? '-' : '+';
        $seconds = abs($seconds);

        return sprintf('%s%02d:%02d', $sign, intdiv($seconds, 3600), intdiv($seconds % 3600, 60));
    }
}
