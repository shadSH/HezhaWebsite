<?php

use Illuminate\Support\Facades\Route;
use Modules\System\Category\App\Http\Controllers\v1\CategoryController;

Route::middleware('auth')->group(function (): void {
    Route::prefix('system')->name('system.')->group(function (): void {

        Route::controller(CategoryController::class)->group(function (): void {
            Route::get('categories', 'index')
                ->name('categories.index')
                ->middleware('can:view-category');

            Route::get('categories/fetch', 'fetch')
                ->name('categories.fetch')
                ->middleware('can:view-category');

            Route::post('categories', 'store')
                ->name('categories.store')
                ->middleware('can:create-category');

            Route::put('categories/{category}', 'update')
                ->name('categories.update')
                ->middleware('can:update-category');

            Route::delete('categories/{category}', 'destroy')
                ->name('categories.destroy')
                ->middleware('can:delete-category');
        });
    });
});
