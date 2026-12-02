<?php

namespace App\Rules;

use App\Support\ThemeCss;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * A map of theme tokens to CSS colors ("primary" => "oklch(0.55 0.2 260)").
 */
class ThemeColors implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_array($value)) {
            $fail(__('The :attribute must be a list of colors.'));

            return;
        }

        foreach ($value as $token => $color) {
            if (! in_array($token, ThemeCss::TOKENS, true)) {
                $fail(__('":token" is not a theme color.', ['token' => $token]));

                return;
            }

            if (! ThemeCss::isColor($color)) {
                $fail(__('":color" is not a valid color for :token. Use a value like #2563eb or oklch(0.55 0.2 260).', [
                    'color' => is_string($color) ? mb_substr($color, 0, 40) : gettype($color),
                    'token' => $token,
                ]));

                return;
            }
        }
    }
}
