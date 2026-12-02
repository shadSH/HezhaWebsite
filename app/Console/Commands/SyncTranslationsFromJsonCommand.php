<?php

namespace App\Console\Commands;

use App\Services\TranslationService;
use App\Support\TranslationFileScanner;
use Illuminate\Console\Command;

class SyncTranslationsFromJsonCommand extends Command
{
    protected $signature = 'translations:sync-json
                            {--force : Overwrite values in the database with the values from the files (discards admin edits)}';

    protected $description = 'Import translations from public/locales into the database (new keys only, unless --force)';

    public function handle(TranslationService $translations): int
    {
        $scanner = new TranslationFileScanner;
        $rows = $scanner->rows();

        foreach ($scanner->invalidFiles as $path) {
            $this->warn("Skipping invalid JSON: {$path}");
        }

        if ($rows === []) {
            $this->warn('No translation files found to sync.');

            return self::SUCCESS;
        }

        if (! $this->option('force')) {
            $added = $translations->importMissing();

            $this->info("Sync complete. Added: {$added}. Existing values were kept (use --force to overwrite them).");

            return self::SUCCESS;
        }

        if ($this->input->isInteractive()
            && ! $this->confirm('This overwrites translations edited in the admin panel. Continue?')) {
            return self::FAILURE;
        }

        $result = $translations->overwriteFromFiles();

        $this->info("Sync complete. Created: {$result['created']}, Updated: {$result['updated']}, Skipped files: ".count($scanner->invalidFiles));

        return self::SUCCESS;
    }
}
