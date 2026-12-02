<?php

use App\Http\Controllers\LanguageController;
use Illuminate\Support\Facades\Route;

require __DIR__.'/auth.php';
require __DIR__.'/settings.php';
require __DIR__.'/system.php';

// Shared by the website, the login page and the admin panel.
Route::post('language/switch', [LanguageController::class, 'switch'])
    ->middleware('throttle:30,1')
    ->name('language.switch');
