# AdminManagement Module

This module handles all admin management functionality including Admins, Roles, and Permissions.

## Structure

```
Modules/AdminManagement/
├── Database/
│   ├── Migrations/            # Database migrations
│   ├── Seeders/              # Database seeders
│   └── Factories/            # Model factories
├── Http/
│   ├── Controllers/          # HTTP controllers
│   ├── Requests/             # Form requests
│   └── Resources/            # API resources
├── Models/                   # Eloquent models
├── Actions/                  # Business logic actions
│   ├── Admins/              # Admin-related actions
│   ├── Roles/               # Role-related actions
│   └── Permissions/         # Permission-related actions
├── Providers/                # Service providers
├── Routes/                   # Route definitions
├── Enum/                     # Enums and constants
├── module.json              # Module configuration
├── start.php                # Module bootstrap file
└── README.md                # This file
```

## Features

- **Admin Management**: CRUD operations for admins with role assignment
- **Role Management**: Create, update, delete roles with permission assignment
- **Permission Management**: Manage system permissions
- **Role-Permission Assignment**: Assign permissions to roles
- **Admin Status Management**: Toggle admin active/inactive status
- **Multi-language Support**: Ready for internationalization
- **Admin Interface Integration**: Full integration with admin panel

## Usage

The module is automatically registered through the `AdminManagementServiceProvider` listed in `bootstrap/providers.php`, which also loads its routes inside the `web` middleware group.

### Routes

All routes are prefixed with `/system` and require authentication:

#### Admin Routes
- `GET /system/admins` - List admins
- `POST /system/admins` - Create new admin
- `PUT /system/admins/{admin}` - Update admin
- `DELETE /system/admins/{admin}` - Delete admin
- `POST /system/admins/{admin}/toggle-status` - Toggle admin status

#### Role Routes
- `GET /system/roles` - List roles
- `POST /system/roles` - Create new role
- `PUT /system/roles/{role}` - Update role
- `DELETE /system/roles/{role}` - Delete role
- `GET /system/roles/{role}/assign-permissions` - Assign permissions to role
- `POST /system/roles/{role}/assign-permissions` - Save role permissions

#### Permission Routes
- `GET /system/permissions` - List permissions
- `POST /system/permissions` - Create new permission
- `PUT /system/permissions/{permission}` - Update permission
- `DELETE /system/permissions/{permission}` - Delete permission

### Models

The module includes three main models:
- **Admin**: Admin accounts with role assignment and status management
- **Role**: Roles that can be assigned to admins
- **Permission**: System permissions that can be assigned to roles

### Features

- **Role-Based Access Control**: Full RBAC implementation using Spatie Laravel Permission
- **Admin Status Management**: Admins can be activated/deactivated
- **Permission Assignment**: Roles can have multiple permissions assigned
- **Form Validation**: Comprehensive validation for all forms
- **API Resources**: Structured API responses for frontend integration
- **Search and Filtering**: Built-in search and filtering capabilities

## Dependencies

- Laravel Framework
- Spatie Laravel Permission (for RBAC)
- Inertia.js (for frontend integration)
- App\Enum\Status (for user status management)
- App\Traits\HasSearchableFields (for search functionality)

## Configuration

The module uses the standard Spatie Laravel Permission configuration. Make sure the permission tables are migrated:

```bash
php artisan migrate
```

## Seeding

The module includes seeders for:
- Roles (admin, editor, etc.)
- Permissions (all system permissions)
- Admins (admin user with full permissions)

Run the seeders with:

```bash
php artisan db:seed --class=RoleSeeder
php artisan db:seed --class=PermissionSeeder
php artisan db:seed --class=AdminSeeder
```
