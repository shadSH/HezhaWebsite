<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TranslationService;
use Illuminate\Http\JsonResponse;

class TranslationController extends Controller
{
    public function __construct(private readonly TranslationService $translations) {}

    public function show(string $locale, string $namespace): JsonResponse
    {
        return response()->json($this->translations->get($locale, $namespace));
    }
}
