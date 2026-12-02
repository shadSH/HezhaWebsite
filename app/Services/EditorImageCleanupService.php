<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

/**
 * Deletes images uploaded through the editor (see EditorUploadController).
 *
 * Call deleteRemovedImages() when editor content is updated and
 * deleteImagesFromContent() when it is deleted, so files do not pile up.
 */
class EditorImageCleanupService
{
    public function deleteImagesFromContent(?string $html): void
    {
        $this->delete($this->imagePaths($html));
    }

    /**
     * Delete images that were in the old content but are no longer in the new content.
     */
    public function deleteRemovedImages(?string $oldHtml, ?string $newHtml): void
    {
        $this->delete(array_diff($this->imagePaths($oldHtml), $this->imagePaths($newHtml)));
    }

    /**
     * @return list<string> Paths relative to the "public" disk.
     */
    private function imagePaths(?string $html): array
    {
        if (empty($html)) {
            return [];
        }

        preg_match_all('#/storage/(editor-images/[A-Za-z0-9/_.-]+)#', $html, $matches);

        return array_values(array_unique(array_filter(
            $matches[1],
            // Never follow "../" out of the editor-images folder.
            fn (string $path): bool => ! str_contains($path, '..'),
        )));
    }

    /**
     * @param  array<int, string>  $paths
     */
    private function delete(array $paths): void
    {
        if ($paths !== []) {
            Storage::disk('public')->delete(array_values($paths));
        }
    }
}
