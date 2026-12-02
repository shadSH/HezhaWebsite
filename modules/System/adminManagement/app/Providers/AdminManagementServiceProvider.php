<?php

namespace Modules\System\AdminManagement\App\Providers;

use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

class AdminManagementServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        if (! $this->app->routesAreCached()) {
            Route::middleware('web')->group(__DIR__.'/../../routes/v1/web.php');
        }

        $this->loadMigrationsFrom(__DIR__.'/../../database/migrations');
    }
}
