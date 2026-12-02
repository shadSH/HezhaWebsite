<?php

namespace Modules\System\AdminManagement\App\Http\Resources\v1;

use App\Support\DisplayTime;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\System\AdminManagement\App\Models\Admin;

/**
 * @mixin Admin
 */
class FetchAdminResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $actor = $request->user();
        $role = $this->relationLoaded('roles') ? $this->roles->first() : null;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'status' => $this->status,
            'created_at' => DisplayTime::format($this->created_at),
            'role' => $role ? ['id' => $role->id, 'name' => $role->name] : null,
            // Lets the UI hide actions the server would refuse anyway.
            'can_manage' => $actor instanceof Admin && $actor->canManageAdmin($this->resource),
            'is_self' => $actor instanceof Admin && $actor->is($this->resource),
        ];
    }
}
