<?php

namespace Modules\System\Menu\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\System\Menu\App\Models\Menu;
use Modules\System\Menu\App\Models\MenuItem;

class MenuItemFactory extends Factory
{
    protected $model = MenuItem::class;

    public function definition(): array
    {
        $title = $this->faker->unique()->word();

        return [
            'menu_id' => Menu::factory(),
            'title' => [
                'en' => ucfirst($title),
                'ar' => ucfirst($title).' AR',
                'ku' => ucfirst($title).' KU',
            ],
            'url' => $this->faker->url(),
            'type' => $this->faker->randomElement(['custom', 'category']),
            'reference_id' => null,
            'icon' => null,
            'target' => $this->faker->randomElement(['_self', '_blank']),
            'parent_id' => null,
            'order' => $this->faker->numberBetween(0, 100),
            'status' => $this->faker->randomElement(['active', 'inactive']),
        ];
    }

    public function withParent(MenuItem $parent): MenuItemFactory
    {
        return $this->state(fn () => [
            'parent_id' => $parent->id,
        ]);
    }
}
