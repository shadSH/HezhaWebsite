<?php

namespace Modules\System\AdminManagement\App\Http\Requests\v1;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\AdminManagement\App\Models\Role;
use Modules\System\AdminManagement\App\Rules\AssignableRole;

class UpdateAdminRequest extends FormRequest
{
    /**
     * Admins may not edit an admin who has more access than they do
     * (otherwise they could change that admin's email and password).
     */
    public function authorize(): bool
    {
        return $this->user()->canManageAdmin($this->target());
    }

    protected function failedAuthorization(): void
    {
        throw new AuthorizationException(__('You cannot edit an admin who has more permissions than you.'));
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower(trim($this->input('email')))]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('admins', 'email')->ignore($this->target())],
            'role_id' => [
                'required',
                'integer',
                Rule::exists('roles', 'id'),
                new AssignableRole($this->user()),
                $this->keepsLastSuperAdmin(),
            ],
            'password' => ['nullable', 'string', Password::defaults(), 'confirmed'],
        ];
    }

    private function target(): Admin
    {
        return $this->route('admin');
    }

    /**
     * The last active admin with the super admin role must keep that role.
     */
    private function keepsLastSuperAdmin(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            $role = Role::query()->find($value);

            if ($role?->name !== Role::SUPER_ADMIN && $this->target()->isLastActiveSuperAdmin()) {
                $fail(__('This is the last active administrator, so their admin role cannot be removed.'));
            }
        };
    }
}
