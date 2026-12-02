<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEditorUploadRequest extends FormRequest
{
    /**
     * Access is checked by the route ("upload-media" permission).
     */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // "image" excludes SVG by default; max is in kilobytes (5 MB).
            'image' => ['required', 'image', 'max:5120'],
        ];
    }
}
