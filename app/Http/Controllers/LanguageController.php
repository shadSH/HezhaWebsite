<?php

namespace App\Http\Controllers;

use App\Http\Requests\SwitchLanguageRequest;
use Illuminate\Http\RedirectResponse;
use Modules\System\AdminManagement\App\Models\Admin;

class LanguageController extends Controller
{
    public function switch(SwitchLanguageRequest $request): RedirectResponse
    {
        $lang = $request->validated('lang');

        $admin = $request->user();

        if ($admin instanceof Admin) {
            $admin->preferences()->updateOrCreate([], ['language' => $lang]);
        }

        $request->session()->put('locale', $lang);

        app()->setLocale($lang);

        return redirect()->back();
    }
}
