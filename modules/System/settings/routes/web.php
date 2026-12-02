<?php

use App\Enum\PermissionTypes;
use Illuminate\Support\Facades\Route;
use Modules\System\Settings\App\Enums\SettingsSection;
use Modules\System\Settings\App\Http\Controllers\SettingsController;

Route::middleware('auth')->group(function (): void {
    Route::prefix('system')->name('system.')->group(function (): void {
        Route::controller(SettingsController::class)->group(function (): void {
            // /system/settings, /system/settings/branding, ...
            Route::get('settings/{section?}', 'index')
                ->whereIn('section', SettingsSection::values())
                ->name('settings.index')
                ->middleware('can:'.PermissionTypes::VIEW_SETTING->value);

            Route::put('settings/{section}', 'update')
                ->whereIn('section', SettingsSection::values())
                ->name('settings.update')
                ->middleware('can:'.PermissionTypes::UPDATE_SETTING->value);
        });
    });
});
