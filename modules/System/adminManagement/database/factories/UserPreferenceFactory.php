<?php

namespace Modules\System\AdminManagement\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\UserPreference;

class UserPreferenceFactory extends Factory
{
    protected $model = UserPreference::class;

    public function definition(): array
    {
        return [
            'admin_id' => Admin::factory(),
            'language' => $this->faker->randomElement(['en', 'ar', 'ku']),
            'appearance' => $this->faker->randomElement(['light', 'dark', 'system']),
        ];
    }
}
