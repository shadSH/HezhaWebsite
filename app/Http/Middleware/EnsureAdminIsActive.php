<?php

namespace App\Http\Middleware;

use App\Enum\Status;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Modules\System\AdminManagement\App\Models\Admin;
use Symfony\Component\HttpFoundation\Response;

/**
 * Ends the session of an admin that was deactivated while logged in.
 *
 * The login form already refuses inactive admins; this covers sessions and
 * "remember me" cookies that were created before the admin was deactivated.
 */
class EnsureAdminIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $admin = $request->user();

        if ($admin instanceof Admin && $admin->status !== Status::ACTIVE) {
            Auth::guard('web')->logout();

            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->withErrors([
                'email' => __('Your account has been deactivated.'),
            ]);
        }

        return $next($request);
    }
}
