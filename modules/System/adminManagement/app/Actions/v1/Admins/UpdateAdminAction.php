<?php

namespace Modules\System\AdminManagement\App\Actions\v1\Admins;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Role;

class UpdateAdminAction
{
    /**
     * @param  array{name: string, email: string, role_id: int|string, password?: string|null}  $data
     */
    public function handle(array $data, Admin $admin, Admin $actor): Admin
    {
        DB::transaction(function () use ($data, $admin): void {
            $admin->fill([
                'name' => $data['name'],
                'email' => $data['email'],
            ]);

            if (! empty($data['password'])) {
                // Hashed by the model cast. Changing the password also ends the
                // admin's other sessions (AuthenticateSession middleware) and
                // invalidates their "remember me" cookies.
                $admin->password = $data['password'];
                $admin->setRememberToken(Str::random(60));
            }

            $admin->save();

            $admin->syncRoles([Role::findById((int) $data['role_id'])]);
        });

        // When admins change their own password here, keep their current
        // session valid (AuthenticateSession compares against this user).
        if ($actor->is($admin)) {
            Auth::guard('web')->setUser($admin);
        }

        return $admin;
    }
}
