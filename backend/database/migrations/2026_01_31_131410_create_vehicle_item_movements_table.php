<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('t_vehicle_item_movements', function (Blueprint $table) {
            $table->bigIncrements('id');

            $table->unsignedBigInteger('company_id')->index();

            // module: maintenance/personal_item (আপনি দুইটাই চালাতে পারবেন)
            $table->string('module', 24)->default('maintenance')->index();

            $table->string('trx_code', 64)->unique();      // e.g. VML-2601-000001
            $table->string('trx_type', 32)->index();       // INSTALL, RETURN, REPLACE, WARRANTY_RETURN, SCRAP, LOST, DAMAGED, VEHICLE_TO_VEHICLE
            $table->date('trx_date')->index();

            // substore sector (যখন store stock issue/receive হবে)
            $table->unsignedBigInteger('sector_id')->nullable()->index(); // sectors.id

            // vehicle movement
            $table->unsignedBigInteger('from_vehicle_id')->nullable()->index();
            $table->unsignedBigInteger('to_vehicle_id')->nullable()->index();

            // link to maintenance job
            $table->unsignedBigInteger('maintenance_job_id')->nullable()->index(); // t_vehicle_maintenance_jobs.id

            $table->text('note')->nullable();

            $table->unsignedBigInteger('app_by')->nullable()->index();
            $table->string('status', 24)->default('pending')->index();  //pending|approved|cancelled

            $table->timestamps();
            $table->softDeletes();

            $table->foreign('company_id')->references('id')->on('companies')->cascadeOnDelete();
            $table->foreign('sector_id')->references('id')->on('sectors')->nullOnDelete();
            $table->foreign('from_vehicle_id')->references('id')->on('t_vehicles')->nullOnDelete();
            $table->foreign('to_vehicle_id')->references('id')->on('t_vehicles')->nullOnDelete();
            $table->foreign('maintenance_job_id')->references('id')->on('t_vehicle_maintenance_jobs')->nullOnDelete();
            $table->foreign('app_by')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('t_vehicle_item_movements');
    }
};
