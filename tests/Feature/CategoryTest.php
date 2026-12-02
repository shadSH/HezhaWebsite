<?php

use App\Enum\PermissionTypes;
use Modules\System\Category\App\Models\Category;

beforeEach(function (): void {
    $this->actingAs(adminWithPermissions([
        PermissionTypes::VIEW_CATEGORY,
        PermissionTypes::CREATE_CATEGORY,
        PermissionTypes::UPDATE_CATEGORY,
        PermissionTypes::DELETE_CATEGORY,
    ]));
});

function categoryName(string $en): array
{
    return ['en' => $en, 'ar' => $en.' ar', 'ku' => $en.' ku'];
}

it('returns top-level categories with their children from the fetch endpoint', function (): void {
    $news = Category::factory()->create(['name' => categoryName('News'), 'slug' => 'news']);
    Category::factory()->withParent($news)->create(['name' => categoryName('Local'), 'slug' => 'local']);

    $this->getJson('/system/categories/fetch?per_page=5')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.slug', 'news')
        ->assertJsonPath('data.0.children.0.slug', 'local')
        ->assertJsonPath('meta.per_page', 5);
});

it('requires view-category for the fetch endpoint', function (): void {
    $this->actingAs(adminWithPermissions())
        ->getJson('/system/categories/fetch')
        ->assertForbidden();
});

it('searches translatable names in every language', function (): void {
    Category::factory()->create(['name' => ['en' => 'Sports', 'ar' => 'رياضة', 'ku' => 'وەرزش'], 'slug' => 'sports']);
    Category::factory()->create(['name' => categoryName('News'), 'slug' => 'news']);

    $this->get('/system/categories?search=sport')
        ->assertInertia(fn ($page) => $page->has('categories.data', 1));

    $this->get('/system/categories?search=رياض')
        ->assertInertia(fn ($page) => $page->has('categories.data', 1));

    // The language filter works on categories (it used to query a "title" column).
    $this->get('/system/categories?lang=ar')->assertOk();
});

it('gives categories with the same English name unique slugs', function (): void {
    $this->post('/system/categories', ['name' => categoryName('Local')])->assertSessionHasNoErrors();
    $this->post('/system/categories', ['name' => categoryName('Local')])->assertSessionHasNoErrors();
    $this->post('/system/categories', ['name' => categoryName('!!!')])->assertSessionHasNoErrors();

    expect(Category::query()->orderBy('id')->pluck('slug')->all())
        ->toBe(['local', 'local-2', 'category']);
});

it('keeps the slug when a category is renamed', function (): void {
    $category = Category::factory()->create(['name' => categoryName('News'), 'slug' => 'news']);

    $this->put("/system/categories/{$category->id}", ['name' => categoryName('Latest news')])
        ->assertSessionHasNoErrors();

    expect($category->fresh()->slug)->toBe('news')
        ->and($category->fresh()->getTranslation('name', 'en'))->toBe('Latest news');
});

it('does not let a category become its own parent or descendant', function (): void {
    $parent = Category::factory()->create(['name' => categoryName('Parent'), 'slug' => 'parent']);
    $child = Category::factory()->withParent($parent)->create(['name' => categoryName('Child'), 'slug' => 'child']);

    $this->put("/system/categories/{$parent->id}", ['name' => categoryName('Parent'), 'parent_id' => $parent->id])
        ->assertSessionHasErrors('parent_id');

    $this->put("/system/categories/{$parent->id}", ['name' => categoryName('Parent'), 'parent_id' => $child->id])
        ->assertSessionHasErrors('parent_id');

    expect($parent->fresh()->parent_id)->toBeNull();
});

it('refuses to delete a category that has subcategories', function (): void {
    $parent = Category::factory()->create(['name' => categoryName('Parent'), 'slug' => 'parent']);
    $child = Category::factory()->withParent($parent)->create(['name' => categoryName('Child'), 'slug' => 'child']);

    $this->delete("/system/categories/{$parent->id}")->assertSessionHas('error');
    expect($parent->fresh())->not->toBeNull();

    $this->delete("/system/categories/{$child->id}")->assertSessionHas('success');
    $this->delete("/system/categories/{$parent->id}")->assertSessionHas('success');
});
