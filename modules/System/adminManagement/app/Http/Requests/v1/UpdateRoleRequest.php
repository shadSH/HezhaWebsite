<?php

namespace Modules\System\AdminManagement\App\Http\Requests\v1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('roles', 'name')->ignore($this->route('role')),
                'not_regex:/^-|-$/', // Prevent names that start or end with hyphens
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.not_regex' => 'The role name cannot start or end with a hyphen.',
        ];
    }
}
