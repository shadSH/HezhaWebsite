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

    /*
     * The showroom pages below read sample data on the frontend for now
     * (modules/Website/App/resources/js/data/catalog.ts). When the catalog
     * moves to the database, pass the records here as props instead.
     */

    public function products(): Response
    {
        return Inertia::render('website/products');
    }

    public function product(string $slug): Response
    {
        return Inertia::render('website/product', [
            'slug' => $slug,
        ]);
    }

    public function brands(): Response
    {
        return Inertia::render('website/brands');
    }

    public function about(): Response
    {
        return Inertia::render('website/about');
    }

    public function contact(): Response
    {
        return Inertia::render('website/contact');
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
