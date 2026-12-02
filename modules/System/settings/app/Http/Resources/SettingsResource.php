<?php

namespace Modules\System\Settings\App\Http\Resources;

use App\Support\DisplayTime;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\System\Settings\App\Models\SocialMedia;

class SettingsResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $logo = $this->getFirstMedia('logo');

        return [
            'id' => $this->id,
            'web_name' => $this->getTranslations('web_name'),
            'web_title' => $this->getTranslations('web_title'),
            'web_description' => $this->getTranslations('web_description'),
            'timezone' => $this->timezone ?: config('app.timezone'),
            'about_title' => $this->getTranslations('about_title'),
            'about_content' => $this->getTranslations('about_content'),
            'theme' => $this->theme,
            'logo_preview' => $logo
                ? [
                    'id' => $logo->id,
                    'name' => $logo->name,
                    'url' => $logo->getUrl(),
                    'thumb_url' => $logo->getUrl('thumb'),
                    'size' => $logo->size,
                    'mime_type' => $logo->mime_type,
                ]
                : null,
            'social_media' => SocialMediaResource::collection(
                SocialMedia::ordered()->get()
            )->resolve(),
            'created_at' => DisplayTime::format($this->created_at),
            'updated_at' => DisplayTime::format($this->updated_at),
        ];
    }
}
