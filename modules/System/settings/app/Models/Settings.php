<?php

namespace Modules\System\Settings\App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\System\Settings\App\Support\SharedSettings;
use Modules\System\Settings\Database\Factories\SettingsFactory;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Spatie\Translatable\HasTranslations;

class Settings extends Model implements HasMedia
{
    use HasFactory, HasTranslations, InteractsWithMedia;

    protected $guarded = [];

    protected array $translatable = [
        'web_name',
        'web_title',
        'web_description',
        'about_title',
        'about_content',
    ];

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory()
    {
        return SettingsFactory::new();
    }

    protected function casts(): array
    {
        return [
            'theme' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::saved(fn () => SharedSettings::forget());
        static::deleted(fn () => SharedSettings::forget());
    }

    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('thumb')
            ->width(150)
            ->height(150)
            ->sharpen(10)
            ->nonQueued();

        $this->addMediaConversion('mobile')
            ->width(300)
            ->height(300)
            ->sharpen(10)
            ->nonQueued();
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('logo')
            ->singleFile()
            ->acceptsMimeTypes(['image/jpeg', 'image/png', 'image/webp']);
    }

    public function scopeWithMediaRelations($query)
    {
        return $query->with('media');
    }
}
