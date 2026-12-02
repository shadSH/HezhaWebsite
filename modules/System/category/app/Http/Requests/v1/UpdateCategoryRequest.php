<?php

namespace Modules\System\Category\App\Http\Requests\v1;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\System\Category\App\Models\Category;

class UpdateCategoryRequest extends FormRequest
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

            'parent_id' => ['nullable', 'integer', Rule::exists('categories', 'id'), $this->noCycle()],
        ];
    }

    /**
     * A category cannot be its own parent or be moved under its own subcategory.
     */
    private function noCycle(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            /** @var Category $category */
            $category = $this->route('category');

            if ($category->wouldCreateCycle((int) $value)) {
                $fail(__('A category cannot be placed under itself or one of its subcategories.'));
            }
        };
    }
}
