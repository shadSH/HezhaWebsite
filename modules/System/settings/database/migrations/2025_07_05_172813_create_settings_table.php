<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->json('web_name')->nullable();
            $table->json('web_title')->nullable();
            $table->json('web_description')->nullable();
            // Used to show dates and times in the admin panel and on the website.
            $table->string('timezone', 64)->default('UTC');
            // "About us" page content, per language.
            $table->json('about_title')->nullable();
            $table->json('about_content')->nullable();
            // Colors and corner radius for light and dark mode (null = built-in theme).
            $table->json('theme')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
