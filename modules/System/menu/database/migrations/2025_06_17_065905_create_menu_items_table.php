<?php

use App\Enum\Status;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('menu_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('menu_id')->constrained('menus');
            $table->json('title');
            $table->string('url')->nullable();
            // custom, category or page; allowed values live in MenuItem::TYPES.
            $table->string('type', 20)->default('custom');
            $table->integer('reference_id')->nullable();
            $table->string('icon')->nullable();
            $table->enum('target', ['_self', '_blank'])->default('_self');
            $table->foreignId('parent_id')->nullable();
            $table->integer('order')->default(0);
            $table->enum('status', Status::values())->default(Status::ACTIVE->value);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('menu_items');
    }
};
