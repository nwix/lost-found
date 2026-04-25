<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('found_objects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete()->unique();
            $table->json('metadata')->nullable();
            $table->timestamps();
            $table->index('report_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('found_objects');
    }
};

