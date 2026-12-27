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
        Schema::create('t_trip_points', function (Blueprint $table) {
            $table->bigIncrements('id');

            // 🔗 Foreign keys
            $table->foreignId('trip_id')
                ->constrained('t_trips')
                ->cascadeOnDelete();

            $table->foreignId('area_id')
                ->nullable()
                ->constrained('setting_areas')
                ->nullOnDelete();

            // 🚚 Point type and sequence
            $table->string('point_type', 16)     // 'load' or 'unload'
                ->index();

            $table->smallInteger('loadUnloadSequence')->nullable(); // order of stops

            // ⏱ Time tracking
            $table->timestamp('reach_time')->nullable();
            $table->timestamp('leave_time')->nullable();

            // 📝 Additional info
            $table->text('note')->nullable();

            // 👤 Audit fields
            $table->bigInteger('cr_by')->nullable()->comment('Created by user ID');
            $table->bigInteger('app_by')->nullable()->comment('Approved by user ID');
            $table->string('status', 32)->default('active')->index();

            // 🕒 Default timestamps
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_trip_points');
    }
};
