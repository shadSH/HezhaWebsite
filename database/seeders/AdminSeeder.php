<?php

namespace Database\Seeders;

use App\Enum\Status;
use Illuminate\Database\Seeder;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Role;
use RuntimeException;

class AdminSeeder extends Seeder
{
    /**
     * Password used outside production when SEED_ADMIN_PASSWORD is not set.
     */
    private const LOCAL_PASSWORD = '12345678';

    public function run(): void
    {
        $password = $this->password();

        $this->seedAdmin('admin@demo.com', 'Admin User', $password, Role::SUPER_ADMIN);

        // Demo accounts are never created in production.
        if (app()->isProduction()) {
            return;
        }

        $this->seedAdmin('editor@demo.com', 'Editor User', $password, 'editor');

        Admin::factory()->count(30)->create()->each(fn (Admin $admin) => $admin->syncRoles(['editor']));

        $this->command?->info("Admin login:  admin@demo.com / {$password}");
        $this->command?->info("Editor login: editor@demo.com / {$password}");
    }

    private function password(): string
    {
        $password = config('app.seed_admin_password');

        if (filled($password)) {
            return $password;
        }

        if (app()->isProduction()) {
            throw new RuntimeException('Set SEED_ADMIN_PASSWORD before seeding admins in production.');
        }

        return self::LOCAL_PASSWORD;
    }

    /**
     * Create the admin, or reset an existing one, so the seeded password always works.
     */
    private function seedAdmin(string $email, string $name, string $password, string $role): void
    {
        $admin = Admin::query()->firstOrNew(['email' => $email]);

        $admin->forceFill([
            'name' => $name,
            'password' => $password, // hashed by the model cast
            'status' => Status::ACTIVE,
            'email_verified_at' => now(),
        ])->save();

        $admin->syncRoles([$role]);
    }
}
