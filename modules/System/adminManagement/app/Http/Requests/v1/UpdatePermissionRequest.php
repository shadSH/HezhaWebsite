<?php

namespace Modules\System\AdminManagement\App\Http\Requests\v1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePermissionRequest extends FormRequest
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
                Rule::unique('permissions', 'name')->ignore($this->route('permission')),
                'not_regex:/^-|-$/', // Prevent names that start or end with hyphens
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.not_regex' => 'The permission name cannot start or end with a hyphen.',
        ];
    }
}
