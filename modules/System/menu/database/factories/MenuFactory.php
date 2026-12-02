<?php

namespace Modules\System\Menu\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\System\Menu\App\Enums\MenuLocation;
use Modules\System\Menu\App\Models\Menu;

class MenuFactory extends Factory
{
    protected $model = Menu::class;

    public function definition(): array
    {
        $name = $this->faker->unique()->word();

        return [
            'name' => [
                'en' => ucfirst($name),
                'ar' => ucfirst($name).' AR',
                'ku' => ucfirst($name).' KU',
            ],
            'location' => $this->faker->randomElement(MenuLocation::values()),
        ];
    }
}
