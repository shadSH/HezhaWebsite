<?php

namespace Modules\System\AdminManagement\App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Modules\System\AdminManagement\Database\Factories\UserPreferenceFactory;

/**
 * @property string|null $language
 */
class UserPreference extends Model
{
    protected $guarded = [];

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory()
    {
        return UserPreferenceFactory::new();
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'admin_id');
    }
}
