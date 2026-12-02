<?php

namespace Modules\System\Menu\App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Modules\System\Menu\Database\Factories\MenuItemFactory;
use Spatie\Translatable\HasTranslations;

class MenuItem extends Model
{
    use HasFactory, HasTranslations;

    public const TYPES = ['custom', 'category', 'page'];

    public const TARGETS = ['_self', '_blank'];

    /**
     * Deepest nesting level, counted from 0: a top-level item (0), its
     * submenu (1) and that submenu's submenu (2).
     */
    public const MAX_DEPTH = 2;

    protected $fillable = [
        'menu_id',
        'parent_id',
        'title',
        'url',
        'type',
        'reference_id',
        'icon',
        'target',
        'order',
        'status',
    ];

    public array $translatable = ['title'];

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory()
    {
        return MenuItemFactory::new();
    }

    public function menu(): BelongsTo
    {
        return $this->belongsTo(Menu::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(MenuItem::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(MenuItem::class, 'parent_id');
    }
}
