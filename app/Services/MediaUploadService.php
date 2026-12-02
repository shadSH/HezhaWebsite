<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class MediaUploadService
{
    public function upload(
        $model,
        UploadedFile|array|Collection $files,
        string $collection = 'default',
        bool $replace = false,
        ?string $baseFilename = null
    ): void {
        // collect() on a single file object would turn its properties into items.
        $files = collect($files instanceof UploadedFile ? [$files] : $files)->filter();

        if ($files->isEmpty()) {
            return;
        }

        if ($replace) {
            $model->clearMediaCollection($collection);
        }

        foreach ($files as $index => $file) {
            $mediaAdder = $model->addMedia($file);

            if ($baseFilename) {
                $filename = $this->generateFileName($baseFilename, $file, $index);
                $mediaAdder->usingFileName($filename);
            }

            $mediaAdder->toMediaCollection($collection);
        }
    }

    /**
     * Generate a unique file name based on base string and index.
     */
    protected function generateFileName(string $base, UploadedFile $file, int|string|null $index = null): string
    {
        $suffix = $index !== null ? "-{$index}" : '';

        return Str::slug($base).$suffix.'-'.now()->timestamp.'.'.$file->getClientOriginalExtension();
    }
}
