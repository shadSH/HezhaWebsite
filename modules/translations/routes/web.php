<?php

use Illuminate\Support\Facades\Route;
use Modules\Translations\Http\Controllers\TranslationController;

Route::middleware('auth')->prefix('system/translations')->name('system.translations.')->group(function (): void {
    Route::get('/', [TranslationController::class, 'index'])->name('index');
    Route::post('/update', [TranslationController::class, 'update'])->name('update');
    Route::post('/sync', [TranslationController::class, 'sync'])->name('sync');
});
