<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ImagePreviewResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        if (! $this->resource) {
            return [
                'name' => null,
                'url' => null,
                'mobile_url' => null,
                'size' => null,
                'type' => null,
            ];
        }

        return [
            'name' => $this->file_name,
            'url' => $this->getFullUrl(),
            'mobile_url' => $this->hasGeneratedConversion('mobile')
                ? $this->getFullUrl('mobile')
                : null,
            'size' => $this->size,
            'type' => $this->mime_type,
        ];
    }
}
