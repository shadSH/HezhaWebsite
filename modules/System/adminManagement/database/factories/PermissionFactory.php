<?php

namespace Modules\System\AdminManagement\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\System\AdminManagement\App\Models\Permission;

/**
 * @extends Factory<Permission>
 */
class PermissionFactory extends Factory
{
    protected $model = Permission::class;

    public function definition(): array
    {
        return [
            'name' => $this->faker->unique()->word().'-'.$this->faker->unique()->word(),
            'guard_name' => 'web',
        ];
    }
}
