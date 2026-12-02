<?php

use Illuminate\Support\Facades\Route;
use Modules\System\AdminManagement\App\Http\Controllers\v1\AdminController;
use Modules\System\AdminManagement\App\Http\Controllers\v1\PermissionController;
use Modules\System\AdminManagement\App\Http\Controllers\v1\RoleController;

Route::middleware('auth')->group(function (): void {
    Route::prefix('system')->name('system.')->group(function () {
        // Admin routes
        Route::controller(AdminController::class)->group(function () {
            Route::get('admins', 'index')
                ->name('admins.index')
                ->middleware('can:view-admin');

            Route::post('admins', 'store')
                ->name('admins.store')
                ->middleware('can:create-admin');

            Route::put('admins/{admin}', 'update')
                ->name('admins.update')
                ->middleware('can:update-admin');

            Route::delete('admins/{admin}', 'destroy')
                ->name('admins.destroy')
                ->middleware('can:delete-admin');

            Route::post('admins/{admin}/toggle-status', 'toggleStatus')
                ->name('admins.toggle-status')
                ->middleware('can:update-admin');
        });

        // Role routes
        Route::controller(RoleController::class)->group(function () {
            Route::get('roles', 'index')
                ->name('roles.index')
                ->middleware('can:view-role');

            Route::post('roles', 'store')
                ->name('roles.store')
                ->middleware('can:create-role');

            Route::put('roles/{role}', 'update')
                ->name('roles.update')
                ->middleware('can:update-role');

            Route::delete('roles/{role}', 'destroy')
                ->name('roles.destroy')
                ->middleware('can:delete-role');

            Route::get('roles/{role}/assign-permissions', 'createAssignPermissions')
                ->name('roles.create.assign-permissions')
                ->middleware('can:assign-permission');

            Route::post('roles/{role}/assign-permissions', 'storeAssignPermissions')
                ->name('roles.store-assign-permissions')
                ->middleware('can:assign-permission');
        });

        // Permission routes
        Route::controller(PermissionController::class)->group(function () {
            Route::get('permissions', 'index')
                ->name('permissions.index')
                ->middleware('can:view-permission');

            Route::post('permissions', 'store')
                ->name('permissions.store')
                ->middleware('can:create-permission');

            Route::put('permissions/{permission}', 'update')
                ->name('permissions.update')
                ->middleware('can:update-permission');

            Route::delete('permissions/{permission}', 'destroy')
                ->name('permissions.destroy')
                ->middleware('can:delete-permission');
        });
    });
});
