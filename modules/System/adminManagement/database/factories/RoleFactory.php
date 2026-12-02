<?php

namespace Modules\System\AdminManagement\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\System\AdminManagement\App\Models\Role;

/**
 * @extends Factory<Role>
 */
class RoleFactory extends Factory
{
    protected $model = Role::class;

    public function definition(): array
    {
        return [
            'name' => $this->faker->unique()->word(),
            'guard_name' => 'web',
        ];
    }
}
