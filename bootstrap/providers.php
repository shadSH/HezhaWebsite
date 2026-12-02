<?php

use App\Providers\AppServiceProvider;
use Modules\System\AdminManagement\App\Providers\AdminManagementServiceProvider;
use Modules\System\Category\App\Providers\CategoryServiceProvider;
use Modules\System\Menu\App\Providers\MenuServiceProvider;
use Modules\System\Settings\App\Providers\SettingsServiceProvider;
use Modules\Translations\Providers\TranslationsServiceProvider;
use Modules\Website\App\Providers\WebsiteServiceProvider;

return [
    AppServiceProvider::class,
    WebsiteServiceProvider::class,
    CategoryServiceProvider::class,
    MenuServiceProvider::class,
    SettingsServiceProvider::class,
    TranslationsServiceProvider::class,
    AdminManagementServiceProvider::class,
];
