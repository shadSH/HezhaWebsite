<?php

use App\Enum\PermissionTypes;
use Modules\System\Category\App\Models\Category;
use Modules\System\Menu\App\Enums\MenuLocation;
use Modules\System\Menu\App\Models\Menu;
use Modules\System\Menu\App\Models\MenuItem;

beforeEach(function (): void {
    $this->actingAs(adminWithPermissions([
        PermissionTypes::VIEW_MENU,
        PermissionTypes::CREATE_MENU,
        PermissionTypes::UPDATE_MENU,
        PermissionTypes::DELETE_MENU,
    ]));

    $this->menu = Menu::factory()->create([
        'name' => ['en' => 'Main', 'ar' => 'Main', 'ku' => 'Main'],
        'location' => MenuLocation::HEADER,
    ]);
});

function menuItem(int|string $id, array $overrides = []): array
{
    return [
        'id' => $id,
        'parent_id' => null,
        'title' => ['en' => "Item {$id}", 'ar' => null, 'ku' => null],
        'url' => '/item-'.$id,
        'type' => 'custom',
        'target' => '_self',
        'status' => 'active',
        ...$overrides,
    ];
}

function saveItems(array $items, ?string $version = null)
{
    $menu = test()->menu->fresh();

    return test()->post("/system/menus/{$menu->id}/items/store", [
        'items' => $items,
        'version' => $version ?? $menu->updated_at->toISOString(),
    ]);
}

it('saves nested items, including page links, and keeps ids stable', function (): void {
    saveItems([
        menuItem(1700000000001),
        menuItem(1700000000002, ['parent_id' => 1700000000001, 'type' => 'page', 'url' => '/about']),
    ])->assertSessionHasNoErrors()->assertSessionHas('success');

    $parent = MenuItem::query()->whereNull('parent_id')->sole();
    $child = MenuItem::query()->whereNotNull('parent_id')->sole();

    expect($child->parent_id)->toBe($parent->id)
        ->and($child->type)->toBe('page');

    // Save again with the real ids, rename the parent and drop the child.
    saveItems([
        menuItem($parent->id, ['title' => ['en' => 'Renamed']]),
    ])->assertSessionHasNoErrors();

    expect(MenuItem::query()->pluck('id')->all())->toBe([$parent->id])
        ->and($parent->fresh()->getTranslation('title', 'en'))->toBe('Renamed');
});

it('validates menu items instead of failing with a server error', function (): void {
    saveItems([['id' => 1]])->assertSessionHasErrors(['items.0.title', 'items.0.type']);

    saveItems([menuItem(1, ['type' => 'banner'])])->assertSessionHasErrors('items.0.type');

    saveItems([menuItem(1, ['url' => 'javascript:alert(1)'])])->assertSessionHasErrors('items.0.url');

    saveItems([menuItem(1, ['type' => 'category'])])->assertSessionHasErrors('items.0.reference_id');

    expect(MenuItem::query()->count())->toBe(0);
});

it('rejects items that would be placed inside themselves', function (): void {
    saveItems([
        menuItem(1, ['parent_id' => 2]),
        menuItem(2, ['parent_id' => 1]),
    ])->assertSessionHasErrors('items');

    saveItems([menuItem(1, ['parent_id' => 99])])->assertSessionHasErrors('items');
});

it('refuses a save when the menu changed since the editor was opened', function (): void {
    $staleVersion = $this->menu->fresh()->updated_at->toISOString();

    $this->travel(5)->seconds();
    saveItems([menuItem(1)])->assertSessionHasNoErrors();

    saveItems([menuItem(2)], $staleVersion)->assertSessionHas('error');

    expect(MenuItem::query()->count())->toBe(1);
});

it('deletes a menu together with its items', function (): void {
    saveItems([menuItem(1), menuItem(2, ['parent_id' => 1])]);

    $this->delete("/system/menus/{$this->menu->id}")->assertSessionHas('success');

    expect(Menu::query()->count())->toBe(0)
        ->and(MenuItem::query()->count())->toBe(0);
});

it('lists menus without loading their items', function (): void {
    saveItems([menuItem(1)]);

    $this->get('/system/menus')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('menu/index')
            ->missing('menus.data.0.items')
        );
});

it('serves active menu items to the website as a tree', function (): void {
    $category = Category::factory()->create(['slug' => 'news-renamed']);

    saveItems([
        menuItem(1),
        menuItem(2, ['parent_id' => 1]),
        menuItem(3, ['status' => 'inactive']),
        menuItem(4, ['type' => 'category', 'reference_id' => $category->id, 'url' => '/categories/old-slug']),
    ])->assertSessionHasNoErrors();

    auth()->logout();

    $this->getJson('/menus/fetch?location=header')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonCount(2, 'data.0.items')
        ->assertJsonPath('data.0.items.0.title', 'Item 1')
        ->assertJsonPath('data.0.items.0.children.0.title', 'Item 2')
        // Category links use the category's current slug.
        ->assertJsonPath('data.0.items.1.url', '/categories/news-renamed');
});

it('creates and updates menus with a fixed location', function (): void {
    $name = ['en' => 'Footer', 'ar' => 'تذييل', 'ku' => 'پێپەڕ'];

    $this->post('/system/menus', ['name' => $name, 'location' => 'footer'])
        ->assertSessionHasNoErrors();

    $menu = Menu::query()->latest('id')->firstOrFail();
    expect($menu->location)->toBe(MenuLocation::FOOTER);

    $this->put("/system/menus/{$menu->id}", ['name' => $name, 'location' => 'top_navbar'])
        ->assertSessionHasNoErrors();
    expect($menu->fresh()->location)->toBe(MenuLocation::TOP_NAVBAR);

    // Free text is no longer accepted.
    $this->post('/system/menus', ['name' => $name, 'location' => 'somewhere'])
        ->assertSessionHasErrors('location');
    $this->post('/system/menus', ['name' => $name, 'location' => ['en' => 'header']])
        ->assertSessionHasErrors('location');
});

it('lists menus with their location and the location options', function (): void {
    $this->get('/system/menus')
        ->assertInertia(fn ($page) => $page
            ->where('menus.data.0.location', 'header')
            ->has('locations', count(MenuLocation::cases()))
            ->where('locations.1.value', 'top_navbar')
        );
});

it('opens the menu builder', function (): void {
    saveItems([menuItem(1), menuItem(2, ['parent_id' => 1])]);

    $this->get("/system/menus/{$this->menu->id}/items")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('menu/items')
            ->where('menu.data.location', 'header')
            ->where('maxDepth', MenuItem::MAX_DEPTH)
            ->has('menu.data.items', 1)
            ->has('menu.data.items.0.children', 1)
            ->has('locations')
            ->has('categories.data')
        );
});

it('accepts three levels of nesting and rejects a fourth', function (): void {
    saveItems([
        menuItem('new-a'),
        menuItem('new-b', ['parent_id' => 'new-a']),
        menuItem('new-c', ['parent_id' => 'new-b']),
    ])->assertSessionHasNoErrors();

    expect(MenuItem::query()->count())->toBe(3);

    saveItems([
        menuItem('new-a'),
        menuItem('new-b', ['parent_id' => 'new-a']),
        menuItem('new-c', ['parent_id' => 'new-b']),
        menuItem('new-d', ['parent_id' => 'new-c']),
    ])->assertSessionHasErrors('items');
});

it('rejects unknown locations on the public endpoint', function (): void {
    auth()->logout();

    $this->getJson('/menus/fetch?location=banner')->assertStatus(422);
    $this->getJson('/menus/fetch?location=top_navbar')->assertOk()->assertJsonCount(0, 'data');
});
