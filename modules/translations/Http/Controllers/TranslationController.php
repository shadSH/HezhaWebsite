<?php

namespace Modules\Translations\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Translation;
use App\Services\TranslationCatalog;
use App\Services\TranslationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TranslationController extends Controller
{
    private const MAX_KEYS_PER_SAVE = 5000;

    private const MAX_VALUE_LENGTH = 10000;

    public function __construct(private readonly TranslationService $translations) {}

    public function index(Request $request, TranslationCatalog $catalog): Response
    {
        Gate::authorize('view-translation');

        $namespaces = $catalog->namespaces();
        $languages = config('app.supported_locales');

        $language = $request->string('language')->value();
        $file = $request->string('file')->value();

        if (! in_array($language, $languages, true)) {
            // Start on the first language that is not the source language.
            $language = collect($languages)->first(fn (string $code) => $code !== TranslationCatalog::SOURCE_LOCALE)
                ?? TranslationCatalog::SOURCE_LOCALE;
        }

        if (! in_array($file, array_column($namespaces, 'name'), true)) {
            $file = $namespaces[0]['name'] ?? null;
        }

        $editor = $file !== null
            ? $catalog->editor($file, $language)
            : ['languages' => [], 'entries' => []];

        return Inertia::render('admin/translations/index', [
            'namespaces' => $namespaces,
            'languages' => $editor['languages'],
            'sourceLanguage' => TranslationCatalog::SOURCE_LOCALE,
            'selectedLanguage' => $language,
            'selectedFile' => $file,
            'entries' => $editor['entries'],
            'canEdit' => Gate::allows('update-translation'),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        Gate::authorize('update-translation');

        $validated = $request->validate([
            'language' => ['required', 'string', Rule::in(config('app.supported_locales'))],
            'file' => ['required', 'string', 'max:64', Rule::exists('translations', 'namespace')],
            'translations' => ['present', 'array', 'max:'.self::MAX_KEYS_PER_SAVE],
        ]);

        $translations = $this->validTranslations($validated['file'], $validated['translations']);

        $this->translations->upsertMany($validated['language'], $validated['file'], $translations);

        return redirect()->route('system.translations.index', [
            'language' => $validated['language'],
            'file' => $validated['file'],
        ])->with('success', 'Translations updated successfully');
    }

    public function sync(): RedirectResponse
    {
        Gate::authorize('update-translation');

        $added = $this->translations->importMissing();

        return back()->with('success', $added > 0
            ? "{$added} new translation(s) imported from files."
            : 'No new keys found. Database is already up to date.');
    }

    /**
     * Only existing keys of the namespace can be edited, and every value must
     * be text. (Translation keys contain dots, so they are checked here rather
     * than with "translations.*" validation rules.)
     *
     * @param  array<mixed>  $translations
     * @return array<string, string>
     *
     * @throws ValidationException
     */
    private function validTranslations(string $namespace, array $translations): array
    {
        $knownKeys = Translation::query()
            ->where('namespace', $namespace)
            ->distinct()
            ->pluck('key')
            ->flip();

        $errors = [];
        $clean = [];

        foreach ($translations as $key => $value) {
            if (! $knownKeys->has($key)) {
                $errors[] = __('Unknown translation key ":key".', ['key' => $key]);
            } elseif (! is_null($value) && ! is_string($value)) {
                $errors[] = __('The value of ":key" must be text.', ['key' => $key]);
            } elseif (is_string($value) && mb_strlen($value) > self::MAX_VALUE_LENGTH) {
                $errors[] = __('The value of ":key" is too long.', ['key' => $key]);
            } else {
                $clean[(string) $key] = (string) $value;
            }
        }

        if ($errors !== []) {
            throw ValidationException::withMessages(['translations' => array_slice($errors, 0, 10)]);
        }

        return $clean;
    }
}
