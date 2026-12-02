<?php

namespace Modules\System\Category\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;
use Modules\System\Category\App\Models\Category;

class CategoryFactory extends Factory
{
    protected $model = Category::class;

    public function definition(): array
    {
        $en = $this->faker->unique()->word();

        return [
            'name' => [
                'en' => ucfirst($en),
                'ar' => ucfirst($en).' AR',
                'ku' => ucfirst($en).' KU',
            ],
            'slug' => Str::slug($en),
            'parent_id' => null,
        ];
    }

    public function withParent(Category $parent): CategoryFactory
    {
        return $this->state(fn () => [
            'parent_id' => $parent->id,
        ]);
    }
}
