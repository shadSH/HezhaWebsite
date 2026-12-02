<?php

namespace App\Support;

use Illuminate\Support\Facades\File;

class TranslationFileScanner
{
    /**
     * Paths of files that could not be decoded as JSON during the last scan.
     *
     * @var array<int, string>
     */
    public array $invalidFiles = [];

    /**
     * Read every public/locales/{locale}/{namespace}.json file and return a
     * flat list of translation rows in dot notation.
     *
     * @return array<int, array{namespace: string, key: string, locale: string, value: string, source_value: string|null}>
     */
    public function rows(?string $basePath = null): array
    {
        $this->invalidFiles = [];
        $basePath ??= public_path('locales');

        if (! File::isDirectory($basePath)) {
            return [];
        }

        $sources = $this->collectSourceValues($basePath);
        $rows = [];

        foreach (File::directories($basePath) as $localeDir) {
            $locale = basename($localeDir);

            foreach (File::files($localeDir) as $file) {
                if ($file->getExtension() !== 'json') {
                    continue;
                }

                $decoded = json_decode(File::get($file->getPathname()), true);

                if (! is_array($decoded)) {
                    $this->invalidFiles[] = $file->getPathname();

                    continue;
                }

                $namespace = $file->getFilenameWithoutExtension();

                foreach (TranslationFlattener::flatten($decoded) as $key => $value) {
                    $rows[] = [
                        'namespace' => $namespace,
                        'key' => $key,
                        'locale' => $locale,
                        'value' => $value,
                        'source_value' => $sources[$namespace][$key] ?? null,
                    ];
                }
            }
        }

        return $rows;
    }

    /**
     * Build a namespace => [key => english value] reference map used as source_value.
     *
     * @return array<string, array<string, string>>
     */
    private function collectSourceValues(string $basePath): array
    {
        $sourcePath = $basePath.DIRECTORY_SEPARATOR.'en';

        if (! File::isDirectory($sourcePath)) {
            return [];
        }

        $sources = [];

        foreach (File::files($sourcePath) as $file) {
            if ($file->getExtension() !== 'json') {
                continue;
            }

            $decoded = json_decode(File::get($file->getPathname()), true);

            if (is_array($decoded)) {
                $sources[$file->getFilenameWithoutExtension()] = TranslationFlattener::flatten($decoded);
            }
        }

        return $sources;
    }
}
