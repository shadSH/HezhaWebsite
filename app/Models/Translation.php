<?php

namespace App\Models;

use App\Services\TranslationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Translation extends Model
{
    protected $fillable = [
        'namespace',
        'key',
        'locale',
        'value',
        'source_value',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Single-row changes refresh the cached namespace. Bulk writes in
     * TranslationService bypass model events and refresh the cache once.
     */
    protected static function booted(): void
    {
        $invalidate = static function (Translation $translation): void {
            app(TranslationService::class)->forgetCache($translation->locale, $translation->namespace);
        };

        static::saved($invalidate);
        static::deleted($invalidate);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeForNamespace(Builder $query, string $locale, string $namespace): Builder
    {
        return $query->where('locale', $locale)->where('namespace', $namespace);
    }
}
