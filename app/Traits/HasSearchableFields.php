<?php

namespace App\Traits;

use App\Support\DisplayTime;
use DateTime;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

/**
 * Search, filter and sort scopes shared by the admin list pages.
 *
 * Models can declare:
 *   protected array $searchableFields = ['name', 'email'];
 *   protected array $sortableFields = ['id', 'name', 'created_at'];
 *
 * Translatable fields (spatie/laravel-translatable) are searched in every
 * supported language; plain columns are searched as they are.
 */
trait HasSearchableFields
{
    /**
     * Shorter search terms are ignored (they match almost every row and
     * force a full table scan).
     */
    protected int $minSearchLength = 2;

    public function scopeSearch(Builder $query, Request $request): Builder
    {
        $search = trim((string) $request->input('search', ''));

        if (mb_strlen($search) >= $this->minSearchLength) {
            $query->where(function (Builder $query) use ($search): void {
                $this->applySearchConditions($query, $search);
            });
        }

        // Only rows that have a value in the requested language.
        $lang = $request->input('lang');
        $field = $this->translatableSearchFields()[0] ?? null;

        if ($field && in_array($lang, $this->getSupportedLanguages(), true)) {
            $query->whereNotNull("{$field}->{$lang}");
        }

        return $query;
    }

    /**
     * Case-insensitive "contains" search over the searchable fields. LIKE
     * wildcards typed by the user are escaped so they match literally.
     */
    protected function applySearchConditions(Builder $query, string $searchTerm): void
    {
        // "!" is the escape character: it means the same on MySQL, SQLite and PostgreSQL.
        $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($searchTerm)).'%';
        $grammar = $query->getQuery()->getGrammar();
        $translatable = $this->translatableSearchFields();

        foreach ($this->getSearchableFields() as $field) {
            $columns = in_array($field, $translatable, true)
                ? array_map(fn (string $lang): string => "{$field}->{$lang}", $this->getSupportedLanguages())
                : [$field];

            foreach ($columns as $column) {
                // wrap() also turns "name->en" into the right JSON expression for the driver.
                $query->orWhereRaw('lower('.$grammar->wrap($column).") like ? escape '!'", [$pattern]);
            }
        }
    }

    /**
     * @return array<int, string>
     */
    protected function getSearchableFields(): array
    {
        return $this->searchableFields ?? [];
    }

    /**
     * @return array<int, string>
     */
    protected function getSupportedLanguages(): array
    {
        return config('app.supported_locales');
    }

    /**
     * Searchable fields that store one value per language.
     *
     * @return array<int, string>
     */
    protected function translatableSearchFields(): array
    {
        $translatable = method_exists($this, 'getTranslatableAttributes')
            ? $this->getTranslatableAttributes()
            : [];

        return array_values(array_intersect($this->getSearchableFields(), $translatable));
    }

    /**
     * Apply category filtering to the query
     */
    public function scopeFilterByCategory(Builder $query, Request $request): Builder
    {
        $categoryIds = $request->input('category_ids');

        if (is_array($categoryIds) && $categoryIds !== []) {
            $query->whereIn('category_id', array_map('intval', $categoryIds));
        }

        return $query;
    }

    /**
     * Filter by status. An empty value ("All") does not filter.
     */
    public function scopeFilterByStatus(Builder $query, Request $request): Builder
    {
        $status = $request->input('status');

        if (is_string($status) && $status !== '') {
            $query->where('status', $status);
        }

        return $query;
    }

    /**
     * Filter by creation date. The dates are days in the time zone chosen in
     * the settings; created_at is stored in UTC, so the day's start and end
     * are converted to UTC before comparing.
     */
    public function scopeFilterByDateRange(Builder $query, Request $request): Builder
    {
        $dateFrom = (string) $request->input('date_from', '');
        $dateTo = (string) $request->input('date_to', '');
        $timezone = DisplayTime::timezone();
        $column = $this->qualifyColumn('created_at');

        if ($this->isValidDate($dateFrom)) {
            $query->where($column, '>=', Carbon::parse($dateFrom, $timezone)->startOfDay()->utc());
        }

        if ($this->isValidDate($dateTo)) {
            $query->where($column, '<=', Carbon::parse($dateTo, $timezone)->endOfDay()->utc());
        }

        return $query;
    }

    protected function isValidDate(string $date): bool
    {
        $d = DateTime::createFromFormat('Y-m-d', $date);

        return $d && $d->format('Y-m-d') === $date;
    }

    /**
     * Apply all filters to the query
     */
    public function scopeApplyFilters(Builder $query, Request $request): Builder
    {
        return $query
            ->search($request)
            ->filterByCategory($request)
            ->filterByStatus($request)
            ->filterByDateRange($request);
    }

    /**
     * Sort by ?sort=column&direction=asc|desc. Only columns listed in
     * $sortableFields are accepted; translatable columns are sorted by the
     * current language. Defaults to newest first.
     */
    public function scopeApplySort(Builder $query, Request $request): Builder
    {
        $sort = $request->input('sort');
        $direction = $request->input('direction') === 'asc' ? 'asc' : 'desc';
        $sortable = $this->sortableFields ?? ['id', 'created_at'];

        if (! is_string($sort) || ! in_array($sort, $sortable, true)) {
            return $query->orderByDesc($this->qualifyColumn('created_at'))->orderByDesc($this->qualifyColumn($this->getKeyName()));
        }

        $translatable = method_exists($this, 'getTranslatableAttributes') ? $this->getTranslatableAttributes() : [];
        $column = in_array($sort, $translatable, true) ? "{$sort}->".app()->getLocale() : $this->qualifyColumn($sort);

        // The primary key keeps the order stable across pages when values are equal.
        return $query->orderBy($column, $direction)->orderBy($this->qualifyColumn($this->getKeyName()), $direction);
    }
}
