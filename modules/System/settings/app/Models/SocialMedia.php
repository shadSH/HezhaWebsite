<?php

namespace Modules\System\Settings\App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\System\Settings\App\Support\SharedSettings;
use Modules\System\Settings\Database\Factories\SocialMediaFactory;

class SocialMedia extends Model
{
    use HasFactory;

    protected $table = 'social_media';

    protected $fillable = [
        'platform',
        'url',
        'icon',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory()
    {
        return SocialMediaFactory::new();
    }

    protected static function booted(): void
    {
        static::saved(fn () => SharedSettings::forget());
        static::deleted(fn () => SharedSettings::forget());
    }

    /**
     * Platforms that can be added in the settings (value => name).
     */
    public const PLATFORMS = [
        'facebook' => 'Facebook',
        'instagram' => 'Instagram',
        'twitter' => 'X (Twitter)',
        'youtube' => 'YouTube',
        'linkedin' => 'LinkedIn',
        'telegram' => 'Telegram',
        'whatsapp' => 'WhatsApp',
        'tiktok' => 'TikTok',
        'snapchat' => 'Snapchat',
    ];

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function platformOptions(): array
    {
        return array_map(
            fn (string $value, string $label): array => ['value' => $value, 'label' => $label],
            array_keys(self::PLATFORMS),
            self::PLATFORMS,
        );
    }

    /**
     * Scope for active social media.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for ordered social media.
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order', 'asc');
    }
}
