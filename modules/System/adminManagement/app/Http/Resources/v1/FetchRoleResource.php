<?php

namespace Modules\System\AdminManagement\App\Http\Resources\v1;

use App\Support\DisplayTime;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Modules\System\AdminManagement\App\Models\Role;

class FetchRoleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'guard_name' => $this->guard_name,
            // The super admin role cannot be renamed, deleted or edited.
            'is_protected' => $this->name === Role::SUPER_ADMIN,
            'created_at' => DisplayTime::format($this->created_at, 'Y-m-d H:i:s'),
        ];
    }
}
