<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('trip_expenses', function (Blueprint $t) {
            $t->bigIncrements('id');

            $t->foreignId('trip_id')->constrained('t_trips')->cascadeOnDelete();
            $t->bigInteger('expense_head_id')->nullable()->index();
            $t->bigInteger('driver_id')->nullable();
            $t->foreignId('vehicle_id')->nullable()->constrained('t_vehicles')->nullOnDelete();

            $t->date('date');
            $t->decimal('amount', 14, 2);
            $t->string('payment_method', 32)->nullable();
            $t->string('voucher_number', 64)->nullable();
            $t->text('note')->nullable();


            $t->bigInteger('cr_by')->nullable();
            $t->bigInteger('app_by')->nullable();
            $t->string('status', 32)->default('pending')->index();
            $t->timestamps();

            $t->index(['trip_id','driver_id','date','expense_head_id']);
        });
    }

    public function down(): void {
        Schema::dropIfExists('trip_expenses');
    }
};