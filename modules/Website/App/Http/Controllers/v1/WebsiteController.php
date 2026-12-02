<?php

namespace Modules\Website\App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WebsiteController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('website/index');
    }

    public function application(): Response
    {
        return Inertia::render('website/application');
    }

    public function cities(): JsonResponse
    {
        return response()->json([
            'data' => [],
        ]);
    }

    public function storeApplication(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
        ]);

        return redirect()
            ->route('website.application')
            ->with('success', __('Application submitted successfully.'));
    }
}
