<?php

namespace Modules\System\AdminManagement\App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Role;

/**
 * An admin may only give out a role whose permissions they already hold,
 * so nobody can raise their own (or anyone else's) access above their own.
 */
class AssignableRole implements ValidationRule
{
    public function __construct(private readonly Admin $actor) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $role = Role::query()->with('permissions')->find($value);

        if ($role && ! $this->actor->canManageRole($role)) {
            $fail(__('You cannot assign a role that has permissions you do not have.'));
        }
    }
}
