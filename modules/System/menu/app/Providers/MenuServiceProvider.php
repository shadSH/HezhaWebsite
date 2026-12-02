<?php

namespace Modules\System\Menu\App\Providers;

use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

class MenuServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        if (! $this->app->routesAreCached()) {
            Route::middleware('web')->group(__DIR__.'/../../routes/web.php');
        }

        $this->loadMigrationsFrom(__DIR__.'/../../database/migrations');
    }
}
