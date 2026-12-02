<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use Modules\System\AdminManagement\App\Models\Admin;
use Modules\System\Settings\App\Support\SharedSettings;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Public website routes use the website template; everything else
     * (login, admin panel, account settings) uses the admin template.
     */
    public function rootView(Request $request): string
    {
        return $request->routeIs('website.*') ? 'website' : 'app';
    }

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        // The admin panel and the website are separate bundles (app.tsx and
        // website.tsx) that can't render each other's pages. A different
        // version per bundle makes Inertia do a full page load when a link or
        // redirect (logout, the "home" link...) crosses from one to the other.
        return parent::version($request).'|'.$this->rootView($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $admin = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $admin instanceof Admin
                    ? $admin->only(['id', 'name', 'email', 'status', 'created_at', 'updated_at'])
                    : null,
                'permissions' => $admin instanceof Admin ? $admin->permissionNames() : [],
            ],
            // The browser gets the route list from the @routes directive in the
            // Blade layout. This copy is only needed to render the first page on
            // the SSR server, so it is not repeated on every Inertia visit.
            'ziggy' => fn (): ?array => $request->inertia() ? null : [
                ...(new Ziggy(self::ziggyGroup($request)))->toArray(),
                'location' => $request->url(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'warning' => $request->session()->get('warning'),
                'info' => $request->session()->get('info'),
            ],
            'lang' => fn () => app()->getLocale(),
            'settings' => fn (): array => SharedSettings::get(),
        ];
    }

    /**
     * The Ziggy route group (see config/ziggy.php) exposed to the current page.
     */
    public static function ziggyGroup(Request $request): string
    {
        return $request->routeIs('website.*') ? 'website' : 'admin';
    }
}
