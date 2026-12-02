<?php

namespace Database\Seeders;

use App\Services\TranslationService;
use Illuminate\Database\Seeder;

/**
 * Loads the translations in public/locales/{locale}/{namespace}.json into the
 * database. Keys that already exist are left alone, so edits made in the
 * admin panel are kept.
 */
class TranslationSeeder extends Seeder
{
    public function run(TranslationService $translations): void
    {
        $added = $translations->importMissing();

        $this->command?->info("Translations imported: {$added}");
    }
}
