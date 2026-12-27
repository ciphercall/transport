<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('trip_suspense_settlements', function (Blueprint $t) {
            $t->bigIncrements('id');

            $t->foreignId('trip_id')->constrained('t_trips')->cascadeOnDelete();
            $t->bigInteger('driver_id')->nullable()->index();
            $t->foreignId('vehicle_id')->nullable()->constrained('t_vehicles')->nullOnDelete();
            $t->bigInteger('suspense_id')->nullable();

            $t->date('settlement_date');
            $t->decimal('advance_amount', 14, 2)->default(0);
            $t->decimal('expense_total', 14, 2)->default(0);
            $t->decimal('return_amount', 14, 2)->default(0);
            $t->decimal('payable_amount', 14, 2)->default(0);
            $t->text('note')->nullable();

            $t->bigInteger('cr_by')->nullable();
            $t->bigInteger('app_by')->nullable();
            $t->string('status', 32)->default('pending')->index();
            $t->timestamps();

            $t->index(['trip_id','driver_id','settlement_date','status']);
        });
    }

    public function down(): void {
        Schema::dropIfExists('trip_suspense_settlements');
    }
};