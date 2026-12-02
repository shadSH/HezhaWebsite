<?php

use Illuminate\Support\Facades\Route;
use Modules\Website\App\Http\Controllers\v1\WebsiteController;

Route::name('website.')->group(function (): void {
    Route::get('/', [WebsiteController::class, 'index'])->name('index');
    Route::get('/application', [WebsiteController::class, 'application'])->name('application');
    Route::get('/cities', [WebsiteController::class, 'cities'])->name('cities');
    Route::post('/application', [WebsiteController::class, 'storeApplication'])
        ->name('application.store')
        ->middleware('throttle:10,1');
});
