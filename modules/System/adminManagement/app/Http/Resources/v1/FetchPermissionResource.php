<?php

namespace Modules\System\AdminManagement\App\Http\Resources\v1;

use App\Enum\PermissionTypes;
use App\Support\DisplayTime;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FetchPermissionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'guard_name' => $this->guard_name,
            // Built-in permissions are used by the code and cannot be renamed or deleted.
            'is_built_in' => in_array($this->name, PermissionTypes::values(), true),
            'created_at' => DisplayTime::format($this->created_at, 'Y-m-d H:i:s'),
        ];
    }
}
