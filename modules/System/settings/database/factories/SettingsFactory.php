<?php

namespace Modules\System\Settings\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\System\Settings\App\Models\Settings;

class SettingsFactory extends Factory
{
    protected $model = Settings::class;

    public function definition(): array
    {
        return [
            'timezone' => 'UTC',
            'web_name' => [
                'en' => $this->faker->company(),
                'ar' => $this->faker->company(),
                'ku' => $this->faker->company(),
            ],
            'web_title' => [
                'en' => $this->faker->sentence(),
                'ar' => $this->faker->sentence(),
                'ku' => $this->faker->sentence(),
            ],
            'web_description' => [
                'en' => $this->faker->paragraph(),
                'ar' => $this->faker->paragraph(),
                'ku' => $this->faker->paragraph(),
            ],
        ];
    }
}
