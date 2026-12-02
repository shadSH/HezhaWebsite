<?php

namespace App\Services;

use App\Models\Translation;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Read model for the translations editor: which areas (namespaces) exist,
 * how far each language is, and every text with its English original next
 * to the translation, so translators never have to understand the keys.
 */
class TranslationCatalog
{
    /** The language every other language is translated from. */
    public const SOURCE_LOCALE = 'en';

    /**
     * Friendly names for namespaces; others are derived from the name.
     */
    private const NAMESPACE_LABELS = [
        'system' => 'Admin panel',
        'website' => 'Website',
    ];

    /**
     * English name, native name and writing direction per locale.
     */
    private const LANGUAGES = [
        'en' => ['English', 'English', 'ltr'],
        'ar' => ['Arabic', 'العربية', 'rtl'],
        'ku' => ['Kurdish', 'کوردی', 'rtl'],
    ];

    /**
     * @return list<array{name: string, label: string, total: int}>
     */
    public function namespaces(): array
    {
        $key = DB::connection()->getQueryGrammar()->wrap('key');

        return Translation::query()
            ->select('namespace')
            ->selectRaw("count(distinct {$key}) as total")
            ->groupBy('namespace')
            ->orderBy('namespace')
            ->get()
            ->map(fn (Translation $row): array => [
                'name' => $row->namespace,
                'label' => self::NAMESPACE_LABELS[$row->namespace] ?? Str::headline($row->namespace),
                'total' => (int) $row->getAttribute('total'),
            ])
            // Known areas first (admin panel, website), then the rest by name.
            ->sortBy(fn (array $namespace): int => array_flip(array_keys(self::NAMESPACE_LABELS))[$namespace['name']] ?? PHP_INT_MAX)
            ->values()
            ->all();
    }

    /**
     * Everything the editor shows for one namespace and language.
     *
     * @return array{
     *     languages: list<array{code: string, name: string, native: string, dir: string, total: int, translated: int, missing: int, same_as_source: int}>,
     *     entries: list<array{key: string, source: string, value: string}>
     * }
     */
    public function editor(string $namespace, string $language): array
    {
        $rows = Translation::query()
            ->where('namespace', $namespace)
            ->orderBy('id')
            ->get(['key', 'locale', 'value', 'source_value']);

        /** @var Collection<string, Collection<string, string>> $values */
        $values = $rows->groupBy('locale')->map(fn (Collection $group) => $group->pluck('value', 'key'));
        $english = $values->get(self::SOURCE_LOCALE, collect());
        $originals = $rows->whereNotNull('source_value')->pluck('source_value', 'key');
        $englishOriginals = $rows->where('locale', self::SOURCE_LOCALE)->pluck('source_value', 'key');

        // English order first (the order of the source file), then any extra keys.
        $keys = $english->keys()->merge($rows->pluck('key'))->unique()->values();

        $entries = $keys->map(function (string $key) use ($language, $values, $english, $originals, $englishOriginals): array {
            $source = $language === self::SOURCE_LOCALE
                // For English itself, show the text the files shipped with.
                ? ($englishOriginals->get($key) ?? $english->get($key, ''))
                : ($english->get($key) ?? $originals->get($key) ?? '');

            return [
                'key' => $key,
                'source' => (string) $source,
                'value' => (string) ($values->get($language)?->get($key) ?? ''),
            ];
        })->all();

        return [
            'languages' => $this->languages($keys, $values, $english),
            'entries' => $entries,
        ];
    }

    /**
     * @param  Collection<int, string>  $keys
     * @param  Collection<string, Collection<string, string>>  $values
     * @param  Collection<string, string>  $english
     */
    private function languages(Collection $keys, Collection $values, Collection $english): array
    {
        $total = $keys->count();

        return collect(config('app.supported_locales'))
            ->map(function (string $code) use ($keys, $values, $english, $total): array {
                $translations = $values->get($code, collect());

                $translated = $keys->filter(fn (string $key) => trim((string) $translations->get($key, '')) !== '');

                $sameAsSource = $code === self::SOURCE_LOCALE ? 0 : $translated
                    ->filter(fn (string $key) => $translations->get($key) === $english->get($key))
                    ->count();

                [$name, $native, $dir] = self::LANGUAGES[$code] ?? [Str::upper($code), Str::upper($code), 'ltr'];

                return [
                    'code' => $code,
                    'name' => $name,
                    'native' => $native,
                    'dir' => $dir,
                    'total' => $total,
                    'translated' => $translated->count(),
                    'missing' => $total - $translated->count(),
                    'same_as_source' => $sameAsSource,
                ];
            })
            ->values()
            ->all();
    }
}
