<?php

namespace Modules\System\AdminManagement\App\Models;

use App\Enum\Status;
use App\Traits\HasSearchableFields;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Modules\System\AdminManagement\Database\Factories\AdminFactory;
use Spatie\Permission\Contracts\Role as RoleContract;
use Spatie\Permission\Traits\HasRoles;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property string $password
 * @property Status $status
 * @property Carbon|null $email_verified_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read UserPreference|null $preferences
 */
class Admin extends Authenticatable
{
    use HasFactory, HasRoles, HasSearchableFields, Notifiable;

    protected $table = 'admins';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'status',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected array $searchableFields = [
        'name',
        'email',
    ];

    protected array $sortableFields = [
        'id',
        'name',
        'email',
        'status',
        'created_at',
    ];

    /**
     * Create a new factory instance for the model.
     */
    protected static function newFactory()
    {
        return AdminFactory::new();
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'status' => Status::class,
        ];
    }

    public function preferences(): HasOne
    {
        return $this->hasOne(UserPreference::class);
    }

    /**
     * Names of every permission the admin has, directly or through a role.
     *
     * @return Collection<int, string>
     */
    public function permissionNames(): Collection
    {
        return $this->getAllPermissions()->pluck('name')->unique()->values();
    }

    /**
     * Whether the admin already holds every one of the given permissions.
     *
     * Used to stop admins from handing out (or taking away) access they do
     * not have themselves.
     *
     * @param  iterable<string>  $permissionNames
     */
    public function holdsPermissions(iterable $permissionNames): bool
    {
        return collect($permissionNames)->diff($this->permissionNames())->isEmpty();
    }

    /**
     * An admin may only manage admins whose access is not greater than their own.
     */
    public function canManageAdmin(Admin $admin): bool
    {
        return $this->holdsPermissions($admin->permissionNames());
    }

    /**
     * An admin may only manage roles whose permissions they hold themselves.
     */
    public function canManageRole(RoleContract $role): bool
    {
        return $this->holdsPermissions($role->permissions->pluck('name'));
    }

    public function isSuperAdmin(): bool
    {
        return $this->roles->contains('name', Role::SUPER_ADMIN);
    }

    /**
     * Whether removing this admin's access would leave nobody able to manage the system.
     */
    public function isLastActiveSuperAdmin(): bool
    {
        return $this->status === Status::ACTIVE
            && $this->isSuperAdmin()
            && static::activeSuperAdminCount() <= 1;
    }

    public static function activeSuperAdminCount(): int
    {
        return static::query()
            ->where('status', Status::ACTIVE)
            ->whereHas('roles', fn ($query) => $query->where('name', Role::SUPER_ADMIN))
            ->count();
    }
}
