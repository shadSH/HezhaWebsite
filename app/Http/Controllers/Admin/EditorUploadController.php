<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEditorUploadRequest;
use Illuminate\Http\JsonResponse;

/**
 * Stores images pasted or uploaded in the rich text editor.
 *
 * Modules that save editor content must call EditorImageCleanupService when
 * that content is updated or deleted, so replaced images are removed.
 */
class EditorUploadController extends Controller
{
    public function __invoke(StoreEditorUploadRequest $request): JsonResponse
    {
        $path = $request->file('image')->store('editor-images/'.now()->format('Y/m'), 'public');

        return response()->json([
            'url' => asset('storage/'.$path),
        ]);
    }
}
