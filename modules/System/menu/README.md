# Menu Module

This module handles all menu-related functionality in the application.

## Structure

```
Modules/Menu/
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

- CRUD operations for menus
- Hierarchical menu structure with items
- Multi-language support (English, Arabic, Kurdish)
- Menu item management with drag & drop ordering
- Support for different menu types (custom, category, page)
- Admin interface integration

## Usage

The module is automatically registered through the `MenuServiceProvider` listed in `bootstrap/providers.php`, which also loads its routes inside the `web` middleware group.

### Routes

All menu routes are prefixed with `/system` and require authentication:

- `GET /system/menus` - List menus
- `POST /system/menus` - Create new menu
- `PUT /system/menus/{menu}` - Update menu
- `DELETE /system/menus/{menu}` - Delete menu
- `GET /system/menus/{menu}/items` - Manage menu items
- `POST /system/menus/{menu}/items/store` - Save menu items

### Models

The module includes two main models:
- `Menu` - Main menu container with translatable name and location
- `MenuItem` - Individual menu items with hierarchical structure

### Features

- **Translatable Fields**: Menu names, locations, and item titles support multiple languages
- **Hierarchical Structure**: Menu items can have unlimited nesting levels
- **Drag & Drop**: Menu items can be reordered via drag & drop interface
- **Multiple Types**: Support for custom links, category links, and page links
- **Target Options**: Links can open in same window or new tab

## Dependencies

- Laravel Framework
- Spatie Translatable
- Inertia.js (for frontend integration)
- Category Module (for category references)
