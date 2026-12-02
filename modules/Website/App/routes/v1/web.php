<?php

use Illuminate\Support\Facades\Route;
use Modules\Website\App\Http\Controllers\v1\WebsiteController;

Route::name('website.')->group(function (): void {
    Route::get('/', [WebsiteController::class, 'index'])->name('index');
    Route::get('/products', [WebsiteController::class, 'products'])->name('products');
    Route::get('/products/{slug}', [WebsiteController::class, 'product'])
        ->where('slug', '[a-z0-9-]+')
        ->name('products.show');
    Route::get('/brands', [WebsiteController::class, 'brands'])->name('brands');
    Route::get('/about', [WebsiteController::class, 'about'])->name('about');
    Route::get('/contact', [WebsiteController::class, 'contact'])->name('contact');

    Route::get('/application', [WebsiteController::class, 'application'])->name('application');
    Route::get('/cities', [WebsiteController::class, 'cities'])->name('cities');
    Route::post('/application', [WebsiteController::class, 'storeApplication'])
        ->name('application.store')
        ->middleware('throttle:10,1');
});
