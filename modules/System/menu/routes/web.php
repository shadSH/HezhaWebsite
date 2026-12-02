<?php

use Illuminate\Support\Facades\Route;
use Modules\System\Menu\App\Http\Controllers\MenuController;

Route::middleware('auth')->group(function (): void {
    Route::prefix('system')->name('system.')->group(function (): void {
        Route::controller(MenuController::class)->group(function (): void {
            Route::get('menus', 'index')
                ->name('menus.index')
                ->middleware('can:view-menu');

            Route::post('menus', 'store')
                ->name('menus.store')
                ->middleware('can:create-menu');

            Route::put('menus/{menu}', 'update')
                ->name('menus.update')
                ->middleware('can:update-menu');

            Route::delete('menus/{menu}', 'destroy')
                ->name('menus.destroy')
                ->middleware('can:delete-menu');

            Route::get('menus/{menu}/items', 'manageItems')
                ->name('menus.items.index')
                ->middleware('can:update-menu');

            Route::post('menus/{menu}/items/store', 'storeItem')
                ->name('menus.items.store')
                ->middleware('can:update-menu');
        });
    });
});

// Public website endpoint (no auth required)
Route::get('/menus/fetch', [MenuController::class, 'fetchForWebsite'])
    ->middleware('throttle:120,1')
    ->name('menus.fetch');
