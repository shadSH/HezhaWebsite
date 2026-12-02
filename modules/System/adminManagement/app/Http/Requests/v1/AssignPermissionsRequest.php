<?php

namespace Modules\System\AdminManagement\App\Http\Requests\v1;

use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\System\AdminManagement\App\Models\Permission;
use Modules\System\AdminManagement\App\Models\Role;

class AssignPermissionsRequest extends FormRequest
{
    /**
     * Admins may only edit roles whose permissions they hold, and the super
     * admin role always keeps every permission.
     */
    public function authorize(): bool
    {
        $role = $this->role();

        return ! $role->isProtected() && $this->user()->canManageRole($role);
    }

    protected function failedAuthorization(): void
    {
        throw new AuthorizationException($this->role()->isProtected()
            ? __('The admin role always has every permission.')
            : __('You cannot change a role that has permissions you do not have.'));
    }

    public function rules(): array
    {
        return [
            'permissions' => ['present', 'array'],
            'permissions.*' => ['integer', 'distinct', Rule::exists('permissions', 'id'), $this->grantable()],
        ];
    }

    /**
     * @return list<int>
     */
    public function permissionIds(): array
    {
        return array_map('intval', $this->validated('permissions'));
    }

    private function role(): Role
    {
        return $this->route('role');
    }

    /**
     * An admin cannot grant a permission they do not have.
     */
    private function grantable(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            $permission = Permission::query()->find($value);

            if ($permission && ! $this->user()->holdsPermissions([$permission->name])) {
                $fail(__('You cannot grant the ":name" permission because you do not have it.', ['name' => $permission->name]));
            }
        };
    }
}
