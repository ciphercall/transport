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
        Schema::create('t_vehicle_maintenance_parts', function (Blueprint $t) {
            $t->bigIncrements('id');

            // 🔗 Foreign Relations
            $t->foreignId('maintenance_job_id')
                ->constrained('t_vehicle_maintenance_jobs')
                ->cascadeOnDelete();

            $t->bigInteger('part_id')
                ->nullable();

            // 🧩 Part Details
            $t->string('part_name', 128);
            $t->enum('part_type', ['new', 'reconditon', 'used', 'other'])
            ->default('new');
            $t->string('unit', 32)->nullable();
            $t->decimal('quantity', 10, 2);
            $t->string('batch_no', 128)->nullable();

            $t->decimal('unit_price', 14, 2)->default(0);
            $t->decimal('total_price', 14, 2)->storedAs('quantity * unit_price');

            // ⚙️ Source Info
            $t->enum('source', ['stock', 'purchase', 'vendor', 'other'])
                ->default('stock');

            $t->boolean('is_warranty')
                ->default(false)
                ->comment('Whether part replaced under warranty');


            $t->text('remarks')->nullable();

            // ⏱️ Audit
            $t->timestamps();
            $t->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_vehicle_maintenance_parts');
    }
};