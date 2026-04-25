<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('matches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lost_report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('found_report_id')->constrained('reports')->cascadeOnDelete();
            $table->float('score');
            $table->json('explanation')->nullable();
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('status', ['pending', 'accepted', 'rejected'])->default('pending');
            $table->timestamps();
            $table->unique(['lost_report_id', 'found_report_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('matches');
    }
};

