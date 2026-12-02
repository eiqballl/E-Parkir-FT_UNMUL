<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parking_areas', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('short_name');
            $table->enum('building_id', ['masjaya', 'gedung-c', 'gedung-d']);
            $table->enum('vehicle', ['motor', 'mobil']);
            $table->string('vehicle_label');
            $table->string('block_label');
            $table->string('entry_label');
            $table->unsignedInteger('available_slots');
            $table->unsignedInteger('total_slots');
            $table->timestamps();
        });

        Schema::create('parking_slots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parking_area_id')->constrained('parking_areas')->cascadeOnDelete();
            $table->string('code', 8);
            $table->boolean('occupied')->default(false);
            $table->timestamps();

            $table->unique(['parking_area_id', 'code']);
        });

        Schema::create('crowd_trends', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parking_area_id')->constrained('parking_areas')->cascadeOnDelete();
            $table->enum('day_code', ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']);
            $table->string('hour', 10);
            $table->string('axis_label', 4);
            $table->unsignedTinyInteger('occupancy_pct');
            $table->string('quietest_hint')->nullable();
            $table->timestamps();
        });

        Schema::create('support_reports', function (Blueprint $table) {
            $table->id();
            $table->string('nim', 20)->nullable();
            $table->string('topic');
            $table->text('message');
            $table->enum('status', ['open', 'in_progress', 'resolved'])->default('open');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('support_reports');
        Schema::dropIfExists('crowd_trends');
        Schema::dropIfExists('parking_slots');
        Schema::dropIfExists('parking_areas');
    }
};
