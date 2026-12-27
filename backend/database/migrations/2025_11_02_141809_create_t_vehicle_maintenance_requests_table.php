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
        Schema::create('t_vehicle_maintenance_requests', function (Blueprint $t) {
            $t->bigIncrements('id');

            // --- Vehicle & Source ---
            $t->foreignId('vehicle_id')
                ->constrained('t_vehicles')
                ->cascadeOnDelete();
            $t->bigInteger('driver_id')
                ->nullable();
            $t->bigInteger('workshop_id')
                ->nullable()
                ->constrained('t_workshops')
                ->nullOnDelete();

            // --- Request Basic Info ---
            $t->date('request_date');
            $t->string('issue_type', 128)->nullable()
                ->comment('Example: Brake Noise, Engine Overheat, Battery Failure');
            $t->text('description')->nullable();
            $t->string('priority', 32)->default('medium')
                ->comment('low / medium / high / critical/argent');
            $t->string('status', 32)->default('pending')->index()
                ->comment('pending / approved / in_progress / completed / declined');

            // --- Maintenance Details ---
            $t->jsonb('requested_parts')->nullable()
                ->comment('Example: [{"part":"Brake Pad","qty":2},{"part":"Coolant","qty":1}]');

            $t->decimal('estimated_cost', 12, 2)->nullable();
            $t->text('approval_note')->nullable();

            // --- Audit Fields ---
            $t->bigInteger('cr_by')->nullable();
            $t->bigInteger('app_by')->nullable();

            $t->timestamps();
            $t->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vehicle_maintenance_requests');
    }
};
