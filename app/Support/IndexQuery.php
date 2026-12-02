<?php

namespace App\Support;

use Illuminate\Http\Request;

/**
 * Shared helpers for the admin list (index) pages.
 */
final class IndexQuery
{
    public const DEFAULT_PER_PAGE = 10;

    public const MAX_PER_PAGE = 100;

    /**
     * The requested page size, clamped so a request cannot load a whole table.
     */
    public static function perPage(Request $request): int
    {
        $perPage = $request->integer('per_page', self::DEFAULT_PER_PAGE);

        if ($perPage < 1) {
            return self::DEFAULT_PER_PAGE;
        }

        return min($perPage, self::MAX_PER_PAGE);
    }

    /**
     * The current filters, sent back to the page so the inputs match the URL
     * after a refresh or when following a shared link.
     *
     * @return array{search: string, date_from: string, date_to: string, per_page: int, sort: string|null, direction: string}
     */
    public static function filters(Request $request): array
    {
        return [
            'search' => $request->string('search')->trim()->value(),
            'date_from' => $request->string('date_from')->value(),
            'date_to' => $request->string('date_to')->value(),
            'per_page' => self::perPage($request),
            'sort' => $request->string('sort')->value() ?: null,
            'direction' => $request->input('direction') === 'asc' ? 'asc' : 'desc',
        ];
    }
}
