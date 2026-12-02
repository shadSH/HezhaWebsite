<?php

namespace Modules\System\Category\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\System\Category\App\Models\Category;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $news = Category::factory()->create([
            'name' => ['en' => 'News', 'ar' => 'أخبار', 'ku' => 'هەواڵ'],
            'slug' => 'news',
        ]);

        $sports = Category::factory()->create([
            'name' => ['en' => 'Sports', 'ar' => 'رياضة', 'ku' => 'وەرزش'],
            'slug' => 'sports',
        ]);

        // Children of News
        Category::factory()
            ->withParent($news)
            ->create([
                'name' => ['en' => 'Local', 'ar' => 'محلي', 'ku' => 'هەرێمی'],
                'slug' => 'news-local',
            ]);

        Category::factory()
            ->withParent($news)
            ->create([
                'name' => ['en' => 'International', 'ar' => 'دولي', 'ku' => 'نێودەوڵەتی'],
                'slug' => 'news-international',
            ]);

        // Children of Sports
        Category::factory()
            ->withParent($sports)
            ->create([
                'name' => ['en' => 'Football', 'ar' => 'كرة قدم', 'ku' => 'پێڵی'],
                'slug' => 'sports-football',
            ]);

        Category::factory()
            ->withParent($sports)
            ->create([
                'name' => ['en' => 'Basketball', 'ar' => 'كرة سلة', 'ku' => 'تۆپی هەناو'],
                'slug' => 'sports-basketball',
            ]);

        Category::factory()->count(100)->create();
    }
}
