<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Create social_media table
        Schema::create('social_media', function (Blueprint $table) {
            $table->id();
            $table->string('platform'); // facebook, twitter, instagram, youtube, linkedin, etc.
            $table->string('url');
            $table->string('icon')->nullable(); // icon class or name
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {

        Schema::dropIfExists('social_media');
    }
};
