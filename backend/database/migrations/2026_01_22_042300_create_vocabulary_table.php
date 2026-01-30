<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('vocabulary', function (Blueprint $table) {
            $table->id();
            $table->foreignId('topic_id')->constrained()->onDelete('cascade');
            $table->string('word');
            $table->text('definition');
            $table->text('definition_vi')->nullable();
            $table->text('example_sentence');
            $table->string('difficulty', 20)->default('beginner');
            $table->text('image_url')->nullable();
            $table->text('image_prompt')->nullable();
            $table->timestamp('cached_at')->nullable();
            $table->json('multiple_choice_options')->nullable();
            $table->integer('usage_count')->default(0);
            $table->timestamp('last_used_at')->nullable();
            $table->timestamps();

            $table->index('topic_id');
            $table->index('difficulty');
            $table->index('word');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vocabulary');
    }
};
