<?php

namespace App\Support;

class TranslationFlattener
{
    /**
     * Convert a nested translation array into dot-notation keys.
     *
     * @param  array<string, mixed>  $translations
     * @return array<string, string>
     */
    public static function flatten(array $translations, string $prefix = ''): array
    {
        $flattened = [];

        foreach ($translations as $key => $value) {
            $newKey = $prefix ? $prefix.'.'.$key : $key;

            if (is_array($value)) {
                $flattened += self::flatten($value, $newKey);
            } else {
                $flattened[$newKey] = (string) $value;
            }
        }

        return $flattened;
    }

    /**
     * Rebuild a nested array from dot-notation keys.
     *
     * @param  array<string, mixed>  $flattened
     * @return array<string, mixed>
     */
    public static function unflatten(array $flattened): array
    {
        $nested = [];

        foreach ($flattened as $key => $value) {
            $keys = explode('.', $key);
            $current = &$nested;

            foreach ($keys as $segment) {
                if (! isset($current[$segment]) || ! is_array($current[$segment])) {
                    $current[$segment] = [];
                }
                $current = &$current[$segment];
            }

            $current = $value;
            unset($current);
        }

        return $nested;
    }
}
