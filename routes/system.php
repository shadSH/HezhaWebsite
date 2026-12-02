<?php

use App\Enum\PermissionTypes;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EditorUploadController;
use Illuminate\Support\Facades\Route;

Route::prefix('system')
    ->middleware('auth')
    ->name('system.')
    ->group(function (): void {
        Route::get('dashboard', [DashboardController::class, 'index'])
            ->name('dashboard')
            ->middleware('can:'.PermissionTypes::VIEW_DASHBOARD->value);

        Route::post('editor-upload', EditorUploadController::class)
            ->name('editor.upload')
            ->middleware(['can:'.PermissionTypes::UPLOAD_MEDIA->value, 'throttle:30,1']);
    });
