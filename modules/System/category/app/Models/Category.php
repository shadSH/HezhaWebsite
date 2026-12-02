<?php

namespace Modules\System\Category\App\Models;

use App\Traits\HasSearchableFields;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;
use Modules\System\Category\Database\Factories\CategoryFactory;
use Spatie\Translatable\HasTranslations;

class Category extends Model
{
    use HasFactory, HasSearchableFields, HasTranslations;

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory()
    {
        return CategoryFactory::new();
    }

    protected array $translatable = [
        'name',
    ];

    protected array $searchableFields = [
        'name',
    ];

    protected array $sortableFields = [
        'id',
        'name',
        'slug',
        'created_at',
    ];

    protected $fillable = [
        'name',
        'slug',
        'parent_id',
    ];

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    /**
     * A URL-safe slug that no other category uses ("news", "news-2", ...).
     * Names without Latin characters fall back to "category".
     */
    public static function uniqueSlug(string $source): string
    {
        $base = Str::slug($source) ?: 'category';

        $taken = static::query()
            ->where('slug', $base)
            ->orWhere('slug', 'like', $base.'-%')
            ->pluck('slug')
            ->flip();

        $slug = $base;

        for ($i = 2; $taken->has($slug); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }

    /**
     * Whether making $parentId this category's parent would create a loop
     * (the category itself or one of its own subcategories).
     */
    public function wouldCreateCycle(int $parentId): bool
    {
        $ancestorId = $parentId;

        // The depth limit only protects against loops already in the data.
        for ($depth = 0; $ancestorId !== null && $depth < 100; $depth++) {
            if ($ancestorId === $this->getKey()) {
                return true;
            }

            $ancestorId = static::query()->whereKey($ancestorId)->value('parent_id');
        }

        return false;
    }
}
