<?php

namespace Modules\System\AdminManagement\App\Models;

use App\Enum\PermissionTypes;
use App\Traits\HasSearchableFields;
use Modules\System\AdminManagement\Database\Factories\PermissionFactory;
use Spatie\Permission\Models\Permission as SpatiePermission;

class Permission extends SpatiePermission
{
    use HasSearchableFields;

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
        return PermissionFactory::new();
    }

    /**
     * Built-in permissions are referenced by name in the code (routes, menus,
     * seeders), so renaming or deleting them would break the app.
     */
    public function isBuiltIn(): bool
    {
        return in_array($this->name, PermissionTypes::values(), true);
    }
}
