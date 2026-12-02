<?php

namespace App\Support;

use Illuminate\Foundation\Inspiring;

/**
 * The quote shown beside the login and confirm-password forms. Sent only to
 * those pages instead of being computed for every request.
 */
final class AuthQuote
{
    /**
     * @return array{message: string, author: string}
     */
    public static function random(): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-')->pad(2, '');

        return ['message' => trim($message), 'author' => trim($author)];
    }
}
