# Category Module

This module handles all category-related functionality in the application.

## Structure

```
Modules/Category/
├── Actions/                    # Business logic actions
│   ├── StoreCategoryAction.php
│   ├── UpdateCategoryAction.php
│   ├── DeleteCategoryAction.php
│   └── FetchCategoryAction.php
├── Database/
│   ├── Migrations/            # Database migrations
│   ├── Seeders/              # Database seeders
│   └── Factories/            # Model factories
├── Http/
│   ├── Controllers/          # HTTP controllers
│   ├── Requests/             # Form requests
│   └── Resources/            # API resources
├── Models/                   # Eloquent models
├── Providers/                # Service providers
├── Routes/                   # Route definitions
├── module.json              # Module configuration
├── start.php                # Module bootstrap file
└── README.md                # This file
```

## Features

- CRUD operations for categories
- Hierarchical category structure (parent/child relationships)
- Multi-language support (English, Arabic, Kurdish)
- Search and filtering capabilities
- Admin interface integration

## Usage

The module is automatically registered through the `CategoryServiceProvider` listed in `bootstrap/providers.php`, which also loads its routes inside the `web` middleware group.

### Routes

All category routes are prefixed with `/system` and require authentication:

- `GET /system/categories` - List categories
- `GET /system/categories/fetch` - Fetch categories for AJAX
- `POST /system/categories` - Create new category
- `PUT /system/categories/{category}` - Update category
- `DELETE /system/categories/{category}` - Delete category

### Model

The `Category` model includes:
- Translatable fields (name)
- Searchable fields
- Parent/child relationships
- Factory support

### Actions

Business logic is separated into action classes:
- `StoreCategoryAction` - Handle category creation
- `UpdateCategoryAction` - Handle category updates
- `DeleteCategoryAction` - Handle category deletion
- `FetchCategoryAction` - Handle category fetching with filters

## Dependencies

- Laravel Framework
- Spatie Translatable
- Inertia.js (for frontend integration)
