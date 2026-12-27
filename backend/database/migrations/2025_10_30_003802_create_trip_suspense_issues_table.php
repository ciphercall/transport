<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('trip_suspense_issues', function (Blueprint $t) {
            $t->bigIncrements('id');

            $t->foreignId('trip_id')->constrained('t_trips')->cascadeOnDelete();
            $t->bigInteger('driver_id')->nullable();
            $t->foreignId('vehicle_id')->nullable()->constrained('t_vehicles')->nullOnDelete();

            $t->string('voucher_number', 64)->unique();
            $t->date('issue_date');
            $t->decimal('advance_amount', 14, 2)->default(0);
            $t->string('payment_method', 32)->nullable();
            $t->bigInteger('account_head')->nullable();
            $t->text('purpose')->nullable();

            $t->bigInteger('paymentHead_id')->nullable();
            $t->text('note')->nullable();

            $t->bigInteger('cr_by')->nullable();
            $t->bigInteger('app_by')->nullable();
            $t->string('status', 32)->default('pending')->index();
            $t->timestamps();

            $t->index(['trip_id','driver_id','vehicle_id']);
        });
    }

    public function down(): void {
        Schema::dropIfExists('trip_suspense_issues');
    }
};
