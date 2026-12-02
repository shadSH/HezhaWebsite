<?php

namespace Modules\System\Menu\App\Models;

use App\Traits\HasSearchableFields;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Modules\System\Menu\App\Enums\MenuLocation;
use Modules\System\Menu\Database\Factories\MenuFactory;
use Spatie\Translatable\HasTranslations;

/**
 * @property int $id
 * @property MenuLocation $location
 */
class Menu extends Model
{
    use HasFactory, HasSearchableFields, HasTranslations;

    protected $fillable = [
        'name',
        'location',
    ];

    public array $translatable = ['name'];

    protected array $searchableFields = [
        'name',
        'location',
    ];

    protected array $sortableFields = [
        'id',
        'name',
        'location',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'location' => MenuLocation::class,
        ];
    }

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory()
    {
        return MenuFactory::new();
    }

    public function items(): HasMany
    {
        return $this->hasMany(MenuItem::class);
    }
}
