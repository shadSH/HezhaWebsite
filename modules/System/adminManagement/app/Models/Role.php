<?php

namespace Modules\System\AdminManagement\App\Models;

use App\Traits\HasSearchableFields;
use Modules\System\AdminManagement\Database\Factories\RoleFactory;
use Spatie\Permission\Models\Role as SpatieRole;

class Role extends SpatieRole
{
    use HasSearchableFields;

    /**
     * The role that always keeps every permission. It cannot be renamed,
     * deleted or have its permissions changed from the admin panel.
     */
    public const SUPER_ADMIN = 'admin';

    protected array $searchableFields = [
        'name',
        'guard_name',
    ];

    protected array $sortableFields = [
        'id',
        'name',
        'guard_name',
        'created_at',
    ];

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory()
    {
        return RoleFactory::new();
    }

    public function isProtected(): bool
    {
        return $this->name === self::SUPER_ADMIN;
    }
}
