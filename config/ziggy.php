<?php

/*
|--------------------------------------------------------------------------
| Ziggy route groups
|--------------------------------------------------------------------------
|
| Only the routes a layout actually calls are sent to the browser, so the
| public website never receives the list of admin panel endpoints.
|
| app.blade.php uses @routes('admin'), website.blade.php uses @routes('website').
|
*/

return [
    'groups' => [
        'website' => [
            'website.*',
            'menus.fetch',
            'language.switch',
            'api.translations.show',
        ],

        'admin' => [
            'system.*',
            'login',
            'logout',
            'password.confirm',
            'profile.*',
            'password.edit',
            'password.update',
            'appearance',
            'language.switch',
            'website.index',
            'api.translations.show',
        ],
    ],
];
