<?php

namespace Modules\System\Category\App\Http\Requests\v1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'array'],
            'name.en' => ['required', 'string', 'max:100'],
            'name.ku' => ['required', 'string', 'max:100'],
            'name.ar' => ['required', 'string', 'max:100'],

            'parent_id' => ['nullable', 'integer', Rule::exists('categories', 'id')],
        ];
    }
}
