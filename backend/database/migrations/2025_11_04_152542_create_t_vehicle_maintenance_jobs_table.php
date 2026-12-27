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
        Schema::create('t_vehicle_maintenance_jobs', function (Blueprint $t) {
            $t->bigIncrements('id');

            // 🔗 Foreign Keys
            $t->bigInteger('maintenance_request_id')
                ->nullable();

            $t->foreignId('workshop_id')
                ->nullable()
                ->constrained('t_workshops')
                ->nullOnDelete();

            $t->foreignId('vehicle_id')
                ->constrained('t_vehicles')
                ->nullOnDelete();

            // 📅 Basic Info
            $t->date('job_date');
            $t->string('job_no', 64)->unique()->index();
            $t->string('job_title', 128);
            $t->text('job_description')->nullable();

            // 💰 Costing
            $t->decimal('labor_cost', 14, 2)->default(0);
            $t->decimal('parts_cost', 14, 2)->default(0);
            $t->decimal('other_cost', 14, 2)->default(0);
            $t->decimal('discount', 14, 2)->default(0);
            $t->decimal('tax', 14, 2)->default(0);
            $t->decimal('grand_total', 14, 2)
                ->storedAs('(labor_cost + parts_cost + other_cost + tax) - discount');
            $t->string('issue_type', 128)->nullable()
                ->comment('Example: Brake Noise, Engine Overheat, Battery Failure');
            $t->string('mechanic_id', 128)  //Mechanicid from employee
                ->nullable();

            // 👨‍🔧 Work & Status
            $t->string('performed_by', 128)  //Mechanic or Vendor name
                ->nullable();
            $t->enum('job_type', ['internal', 'external'])
                ->default('internal');
            $t->enum('status', ['open', 'in_progress', 'completed', 'billed'])
                ->default('open');
            $t->bigInteger('cr_by')->nullable();
            $t->bigInteger('auth_by')->nullable(); //authorized by
            $t->bigInteger('app_by')->nullable();
            // 🕒 Timestamps
            $t->timestamps();
            $t->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vehicle_maintenance_jobs');
    }
};
