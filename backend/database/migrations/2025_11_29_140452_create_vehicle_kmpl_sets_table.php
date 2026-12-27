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
        Schema::create('t_vehicle_kmpl_sets', function (Blueprint $table) {
            $table->bigIncrements('id');

            // 🔗 Company & Vehicle
            $table->foreignId('company_id')
                ->constrained('companies')
                ->cascadeOnDelete();

            $table->foreignId('vehicle_id')
                ->constrained('t_vehicles')
                ->cascadeOnDelete();

            // 📅 কোন তারিখ থেকে এই স্ট্যান্ডার্ড kmpl সেট কার্যকর
            // $table->date('record_date')->comment('Effective date for this KMPL standard set');
            $table->date('record_date')->index();
            // 🧾 Optional: inspection/workshop reference
            // $table->unsignedBigInteger('inspection_id')
            //     ->nullable()
            //     ->comment('Link to vehicle inspection / workshop record if any');
            $table->bigInteger('employee_id')->nullable();

            // 📌 Status: draft / active / inactive
            $table->string('status', 32)
                ->default('draft')
                ->index()
                ->comment('draft / active / inactive');

            $table->text('remarks')->nullable();

            // 👤 Audit fields
            $table->unsignedBigInteger('cr_by')->nullable();
            $table->unsignedBigInteger('app_by')->nullable();

            // 🕒 Timestamps
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')
                ->useCurrent()
                ->useCurrentOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_vehicle_kmpl_sets');
    }
};