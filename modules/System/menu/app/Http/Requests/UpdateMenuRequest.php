<?php

namespace Modules\System\Menu\App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\System\Menu\App\Enums\MenuLocation;

class UpdateMenuRequest extends FormRequest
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
            'name.ar' => ['required', 'string', 'max:100'],
            'name.ku' => ['required', 'string', 'max:100'],

            'location' => ['required', Rule::enum(MenuLocation::class)],
        ];
    }

    public function attributes(): array
    {
        return [
            'name.en' => __('English name'),
            'name.ar' => __('Arabic name'),
            'name.ku' => __('Kurdish name'),
        ];
    }
}
