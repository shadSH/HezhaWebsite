<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\System\Category\Database\Seeders\CategorySeeder;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin::factory(10)->create();

        $this->call([
            PermissionSeeder::class,
            RoleSeeder::class,
            AdminSeeder::class,
            CategorySeeder::class,
            SettingsSeeder::class,
            MenuSeeder::class,
            TranslationSeeder::class,
        ]);
    }
}
