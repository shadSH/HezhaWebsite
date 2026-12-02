<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Admins;

use Illuminate\Support\Facades\DB;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Role;

class StoreAdminAction
{
    /**
     * @param  array{name: string, email: string, password: string, role_id: int|string}  $data
     */
    public function handle(array $data): Admin
    {
        return DB::transaction(function () use ($data): Admin {
            $admin = Admin::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'], // hashed by the model cast
            ]);

            $admin->syncRoles([Role::findById((int) $data['role_id'])]);

            return $admin;
        });
    }
}
