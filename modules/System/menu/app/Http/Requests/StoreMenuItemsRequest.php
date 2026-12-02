<?php

namespace Modules\System\Menu\App\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Modules\System\Menu\App\Models\MenuItem;

class StoreMenuItemsRequest extends FormRequest
{
    public const MAX_ITEMS = 500;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // updated_at of the menu when the page was loaded (see SyncMenuItemsAction).
            'version' => ['nullable', 'string'],

            'items' => ['present', 'array', 'max:'.self::MAX_ITEMS],
            // Existing items send their database id; new items a temporary id.
            'items.*.id' => ['required'],
            'items.*.parent_id' => ['nullable'],
            'items.*.title' => ['required', 'array'],
            'items.*.title.en' => ['required', 'string', 'max:255'],
            'items.*.title.ar' => ['nullable', 'string', 'max:255'],
            'items.*.title.ku' => ['nullable', 'string', 'max:255'],
            'items.*.url' => ['nullable', 'string', 'max:2048', $this->safeUrl()],
            'items.*.type' => ['required', Rule::in(MenuItem::TYPES)],
            'items.*.reference_id' => ['nullable', 'integer', 'required_if:items.*.type,category'],
            'items.*.icon' => ['nullable', 'string', 'max:100'],
            'items.*.target' => ['nullable', Rule::in(MenuItem::TARGETS)],
            'items.*.status' => ['nullable', Rule::in(['active', 'inactive'])],
            'items.*.order' => ['nullable', 'integer', 'min:0'],
        ];
    }

    /**
     * @return array<int, Closure(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $this->validateTree($validator);
            },
        ];
    }

    /**
     * Ids must be unique, parents must be in the list, no item may end up
     * inside itself (which would make it disappear from the menu), and
     * items may be nested at most MenuItem::MAX_DEPTH levels deep.
     */
    private function validateTree(Validator $validator): void
    {
        $parents = [];

        foreach ($this->input('items', []) as $item) {
            $id = (string) $item['id'];

            if (array_key_exists($id, $parents)) {
                $validator->errors()->add('items', __('Menu items must have unique ids.'));

                return;
            }

            $parents[$id] = isset($item['parent_id']) ? (string) $item['parent_id'] : null;
        }

        foreach ($parents as $id => $parentId) {
            if ($parentId !== null && ! array_key_exists($parentId, $parents)) {
                $validator->errors()->add('items', __('A menu item points to a parent that is not in the menu.'));

                return;
            }

            $seen = [$id => true];
            $depth = 0;

            while ($parentId !== null) {
                if (isset($seen[$parentId])) {
                    $validator->errors()->add('items', __('A menu item cannot be placed inside itself.'));

                    return;
                }

                $seen[$parentId] = true;
                $parentId = $parents[$parentId];
                $depth++;
            }

            if ($depth > MenuItem::MAX_DEPTH) {
                $validator->errors()->add('items', __('Menus can only be nested :levels levels deep.', ['levels' => MenuItem::MAX_DEPTH + 1]));

                return;
            }
        }
    }

    /**
     * Relative links and http(s), mailto and tel links only. Blocks
     * javascript:, data: and similar schemes on the public website.
     */
    private function safeUrl(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if (! is_string($value) || $value === '') {
                return;
            }

            $isRelative = str_starts_with($value, '/') && ! str_starts_with($value, '//');
            $isAnchor = str_starts_with($value, '#') || str_starts_with($value, '?');
            $isAllowedScheme = (bool) preg_match('#^(https?://|mailto:|tel:)#i', $value);

            if (! $isRelative && ! $isAnchor && ! $isAllowedScheme) {
                $fail(__('Menu links must start with "/", "https://", "http://", "mailto:" or "tel:".'));
            }
        };
    }
}
