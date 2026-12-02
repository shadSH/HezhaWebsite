<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('translations', function (Blueprint $table) {
            $table->id();
            $table->string('namespace', 64);
            $table->string('key');
            $table->string('locale', 10);
            $table->text('value');
            $table->text('source_value')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['namespace', 'key', 'locale']);
            $table->index(['locale', 'namespace']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('translations');
    }
};
