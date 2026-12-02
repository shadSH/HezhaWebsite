<?php

use App\Http\Controllers\Api\TranslationController;
use Illuminate\Support\Facades\Route;

Route::get('/translations/{locale}/{namespace}', [TranslationController::class, 'show'])
    ->whereIn('locale', config('app.supported_locales'))
    ->where('namespace', '[A-Za-z0-9_-]{1,64}')
    ->middleware('throttle:120,1')
    ->name('api.translations.show');
