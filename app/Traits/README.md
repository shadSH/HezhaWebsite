# HasSearchableFields Trait

Search, filter and sort scopes for the admin list pages.

## Features

- **Search** in plain columns (`name`, `email`) and translatable JSON columns
  (`name->en`, `name->ar`, `name->ku`), case-insensitive, with `%` and `_`
  in the search term matched literally
- **Category, status and date range filters**
- **Language filter**: only rows that have a value in the given language
- **Server-side sorting** limited to the columns a model allows

## Usage

### 1. Add the trait to your model

```php
use App\Traits\HasSearchableFields;

class YourModel extends Model
{
    use HasFactory, HasTranslations, HasSearchableFields;

    // Fields the search box looks in. Translatable fields are searched in every
    // language from config('app.supported_locales'); other fields as they are.
    protected array $searchableFields = ['title', 'slug'];

    // Columns the list may be sorted by (?sort=title&direction=asc).
    protected array $sortableFields = ['id', 'title', 'created_at'];

    protected array $translatable = ['title'];
}
```

### 2. Use it in a controller

```php
use App\Support\IndexQuery;

$results = YourModel::query()
    ->applyFilters($request)
    ->applySort($request)
    ->paginate(IndexQuery::perPage($request)) // clamped to 1..100
    ->withQueryString();

return Inertia::render('your-models/index', [
    'items' => YourResource::collection($results),
    'filters' => IndexQuery::filters($request), // keeps the inputs in sync with the URL
]);
```

On the page, `useIndexFilters()` and `ResourceTable` send these parameters.

### 3. Scopes

- `search($request)` - search term and language filter
- `filterByCategory($request)` - `category_ids[]`
- `filterByStatus($request)` - `status` (empty means "all")
- `filterByDateRange($request)` - `date_from`, `date_to` (`Y-m-d`)
- `applyFilters($request)` - all of the above
- `applySort($request)` - `sort`, `direction`; newest first by default

### 4. Request parameters

- `search` - ignored when shorter than 2 characters
- `lang` - one of the supported locales
- `category_ids[]`, `status`, `date_from`, `date_to`
- `sort` - must be listed in `$sortableFields`, otherwise ignored
- `direction` - `asc` or `desc`
- `per_page` - read by `IndexQuery::perPage()`, at most 100

## Performance

Searching uses `LIKE '%term%'`, which cannot use an index and scans the table.
That is fine for admin lists of a few thousand rows. For large tables use a
MySQL FULLTEXT index or Laravel Scout instead.

## Models using this trait

- `Admin` - name, email
- `Role`, `Permission` - name, guard_name
- `Category` - name (translatable)
- `Menu` - name, location (translatable)
