<?php

namespace App\Enum;

enum PermissionTypes: string
{
    // Dashboard
    case VIEW_DASHBOARD = 'view-dashboard';

    // Users
    case VIEW_USER = 'view-admin';
    case CREATE_USER = 'create-admin';
    case UPDATE_USER = 'update-admin';
    case DELETE_USER = 'delete-admin';

    // Roles
    case VIEW_ROLE = 'view-role';
    case CREATE_ROLE = 'create-role';
    case UPDATE_ROLE = 'update-role';
    case DELETE_ROLE = 'delete-role';
    case ASSIGN_ROLE = 'assign-permission';

    // Permissions
    case VIEW_PERMISSION = 'view-permission';
    case CREATE_PERMISSION = 'create-permission';
    case UPDATE_PERMISSION = 'update-permission';
    case DELETE_PERMISSION = 'delete-permission';

    // Categories
    case VIEW_CATEGORY = 'view-category';
    case CREATE_CATEGORY = 'create-category';
    case UPDATE_CATEGORY = 'update-category';
    case DELETE_CATEGORY = 'delete-category';

    // Menu
    case VIEW_MENU = 'view-menu';
    case CREATE_MENU = 'create-menu';
    case UPDATE_MENU = 'update-menu';
    case DELETE_MENU = 'delete-menu';

    // Settings
    case VIEW_SETTING = 'view-setting';
    case UPDATE_SETTING = 'update-setting';

    // Translations
    case VIEW_TRANSLATION = 'view-translation';
    case UPDATE_TRANSLATION = 'update-translation';

    // Media
    case UPLOAD_MEDIA = 'upload-media';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
