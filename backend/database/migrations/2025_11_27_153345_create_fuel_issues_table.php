<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('t_fuel_issues', function (Blueprint $table) {

            $table->bigIncrements('id');

            // Company & Station
            $table->foreignId('company_id')->nullable()
                ->constrained('companies')->nullOnDelete();

            $table->bigInteger('station_id')->nullable();//sectorID

            // Fuel Item
            $table->string('fuel_name');

            // Vehicle & Driver
            $table->foreignId('vehicle_id')->nullable()
                ->constrained('t_vehicles')->nullOnDelete()->index();

            $table->unsignedBigInteger('driver_id')->nullable();

            // Issue Information
            $table->date('issue_date')->index();
            $table->string('issue_voucher', 64)->unique()->index();

            $table->decimal('quantity', 12, 2);
            $table->decimal('unit_price', 14, 2);

            // PostgreSQL Generated Column
            $table->decimal('total_cost', 14, 2)->storedAs('quantity * unit_price');

            // Meter Reading
            $table->decimal('odometer', 10, 2)->nullable();

            // Issue Type
            $table->enum('issue_type', ['regular', 'emergency'])
                  ->default('regular');

            // Remarks & Status
            $table->text('remarks')->nullable();
            $table->string('status', 32)->default('pending')->index();

            $table->bigInteger('cr_by')->nullable();
            $table->bigInteger('app_by')->nullable();
            // Ledger Reference (optional)
            $table->unsignedBigInteger('ledger_id')->nullable();

            // Timestamps
            $table->timestamps();

        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fuel_issues');
    }
};
