<?php

namespace App\Services;

use App\Models\Translation;
use App\Support\TranslationFileScanner;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Throwable;

class TranslationService
{
    /**
     * Resolve translations for a locale/namespace pair.
     *
     * Uses the application's configured cache store (CACHE_STORE). Empty
     * results are not cached, so requests for made-up namespaces cannot fill
     * the cache. If the cache is unavailable the database is used directly.
     *
     * @return array<string, string>
     */
    public function get(string $locale, string $namespace): array
    {
        $key = $this->cacheKey($locale, $namespace);

        try {
            $cached = Cache::get($key);

            if (is_array($cached)) {
                return $cached;
            }
        } catch (Throwable $exception) {
            report($exception);

            return $this->loadFromDatabase($locale, $namespace);
        }

        $translations = $this->loadFromDatabase($locale, $namespace);

        if ($translations !== []) {
            Cache::forever($key, $translations);
        }

        return $translations;
    }

    /**
     * Save the given translations, writing only the values that changed,
     * then refresh the cache once.
     *
     * @param  array<string, string|null>  $flatTranslations
     * @return int Number of rows inserted or updated
     */
    public function upsertMany(string $locale, string $namespace, array $flatTranslations): int
    {
        $current = Translation::query()->forNamespace($locale, $namespace)->pluck('value', 'key');
        $sources = Translation::query()->forNamespace('en', $namespace)->pluck('value', 'key');
        $now = now();
        $rows = [];

        foreach ($flatTranslations as $key => $value) {
            $value = (string) $value;

            if ($current->has($key) && $current->get($key) === $value) {
                continue;
            }

            $rows[] = [
                'namespace' => $namespace,
                'key' => (string) $key,
                'locale' => $locale,
                'value' => $value,
                'source_value' => $sources->get($key),
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        if ($rows === []) {
            return 0;
        }

        DB::transaction(function () use ($rows): void {
            foreach (array_chunk($rows, 500) as $chunk) {
                Translation::query()->upsert($chunk, ['namespace', 'key', 'locale'], ['value', 'is_active', 'updated_at']);
            }
        });

        $this->forgetCache($locale, $namespace);

        return count($rows);
    }

    /**
     * Import keys found in the public/locales JSON files that are not yet in
     * the database. Existing rows are left untouched so admin edits are kept.
     *
     * @return int Number of newly inserted translations
     */
    public function importMissing(?string $basePath = null): int
    {
        $rows = (new TranslationFileScanner)->rows($basePath);

        if ($rows === []) {
            return 0;
        }

        $existing = [];
        Translation::query()
            ->select('namespace', 'key', 'locale')
            ->cursor()
            ->each(function (Translation $row) use (&$existing): void {
                $existing[$this->rowSignature($row->namespace, $row->key, $row->locale)] = true;
            });

        $insert = [];
        $touched = [];
        $now = now();

        foreach ($rows as $row) {
            $signature = $this->rowSignature($row['namespace'], $row['key'], $row['locale']);

            if (isset($existing[$signature])) {
                continue;
            }

            $existing[$signature] = true;
            $touched[$row['locale'].'|'.$row['namespace']] = [$row['locale'], $row['namespace']];

            $insert[] = [
                'namespace' => $row['namespace'],
                'key' => $row['key'],
                'locale' => $row['locale'],
                'value' => $row['value'],
                'source_value' => $row['source_value'],
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        if ($insert === []) {
            return 0;
        }

        DB::transaction(function () use ($insert): void {
            foreach (array_chunk($insert, 500) as $chunk) {
                Translation::query()->insert($chunk);
            }
        });

        foreach ($touched as [$locale, $namespace]) {
            $this->forgetCache($locale, $namespace);
        }

        return count($insert);
    }

    /**
     * Overwrite database values with the values from the JSON files
     * (translations:sync-json --force). Admin edits to those keys are lost.
     *
     * @return array{created: int, updated: int}
     */
    public function overwriteFromFiles(?string $basePath = null): array
    {
        $rows = (new TranslationFileScanner)->rows($basePath);
        $created = 0;
        $updated = 0;
        $touched = [];

        foreach ($rows as $row) {
            $translation = Translation::withoutEvents(fn () => Translation::updateOrCreate(
                ['namespace' => $row['namespace'], 'key' => $row['key'], 'locale' => $row['locale']],
                ['value' => $row['value'], 'source_value' => $row['source_value'], 'is_active' => true],
            ));

            $translation->wasRecentlyCreated ? $created++ : $updated++;
            $touched[$row['locale'].'|'.$row['namespace']] = [$row['locale'], $row['namespace']];
        }

        foreach ($touched as [$locale, $namespace]) {
            $this->forgetCache($locale, $namespace);
        }

        return ['created' => $created, 'updated' => $updated];
    }

    public function forgetCache(string $locale, string $namespace): void
    {
        Cache::forget($this->cacheKey($locale, $namespace));
    }

    /**
     * @return array<string, string>
     */
    private function loadFromDatabase(string $locale, string $namespace): array
    {
        return Translation::query()
            ->active()
            ->forNamespace($locale, $namespace)
            ->pluck('value', 'key')
            ->all();
    }

    private function cacheKey(string $locale, string $namespace): string
    {
        return "translations:{$locale}:{$namespace}";
    }

    private function rowSignature(string $namespace, string $key, string $locale): string
    {
        return $namespace."\0".$key."\0".$locale;
    }
}
