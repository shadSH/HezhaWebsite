<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'name' => $this->file_name,
            'url' => $this->getFullUrl(),
            'size' => $this->size,
            'type' => $this->mime_type,
        ];
    }
}
