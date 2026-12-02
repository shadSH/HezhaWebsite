<?php

namespace Modules\System\Settings\App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Support\Timezones;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\System\Settings\App\Actions\UpdateSettingsAction;
use Modules\System\Settings\App\Enums\SettingsSection;
use Modules\System\Settings\App\Http\Requests\UpdateSettingsRequest;
use Modules\System\Settings\App\Http\Resources\SettingsResource;
use Modules\System\Settings\App\Models\Settings;
use Modules\System\Settings\App\Models\SocialMedia;

class SettingsController extends Controller
{
    public function index(?string $section = null): Response
    {
        $current = SettingsSection::from($section ?? SettingsSection::GENERAL->value);
        $settings = Settings::query()->withMediaRelations()->firstOrFail();

        return Inertia::render('settings/index', [
            'section' => $current->value,
            // Not "settings": that name is the shared prop the layout reads (logo, site name).
            'siteSettings' => SettingsResource::make($settings)->resolve(),
            'timezones' => $current === SettingsSection::GENERAL ? Timezones::options() : [],
            'platforms' => SocialMedia::platformOptions(),
        ]);
    }

    public function update(UpdateSettingsRequest $request, string $section, UpdateSettingsAction $action): RedirectResponse
    {
        $action->handle($request->section(), $request->validated(), $request->file('logo'));

        return redirect()
            ->route('system.settings.index', ['section' => $section])
            ->with('success', __('Settings saved.'));
    }
}
