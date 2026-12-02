<?php

use App\Enum\PermissionTypes;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function (): void {
    Storage::fake('public');
});

it('requires the upload-media permission', function (): void {
    $this->actingAs(adminWithPermissions())
        ->postJson('/system/editor-upload', ['image' => UploadedFile::fake()->image('a.png')])
        ->assertForbidden();
});

it('stores editor images for admins with the permission', function (): void {
    $this->actingAs(adminWithPermissions([PermissionTypes::UPLOAD_MEDIA]));

    $response = $this->postJson('/system/editor-upload', ['image' => UploadedFile::fake()->image('a.png')])
        ->assertOk()
        ->assertJsonStructure(['url']);

    $path = str($response->json('url'))->after('/storage/')->value();
    Storage::disk('public')->assertExists($path);
});

it('rejects images larger than 5 MB and non-images', function (): void {
    $this->actingAs(adminWithPermissions([PermissionTypes::UPLOAD_MEDIA]));

    $this->postJson('/system/editor-upload', ['image' => UploadedFile::fake()->image('big.png')->size(6000)])
        ->assertJsonValidationErrors('image');

    $this->postJson('/system/editor-upload', ['image' => UploadedFile::fake()->create('x.svg', 1, 'image/svg+xml')])
        ->assertJsonValidationErrors('image');
});
