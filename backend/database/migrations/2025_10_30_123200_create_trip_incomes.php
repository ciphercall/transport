<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trip_incomes', function (Blueprint $t) {
            $t->bigIncrements('id');

            // 🔗 Foreign Keys
            $t->foreignId('trip_id')->constrained('t_trips')->cascadeOnDelete();
            $t->bigInteger('customer_id')->nullable()->index(); // Customer or party
            $t->foreignId('vehicle_id')->nullable()->constrained('t_vehicles')->nullOnDelete();
            $t->bigInteger('driver_id')->nullable();

            // 💰 Income details
            $t->string('voucher_number', 64)->unique();
            $t->date('income_date');
            $t->unsignedBigInteger('income_head_id');
            $t->decimal('income_amount', 14, 2)->default(0);
            $t->string('payment_method', 32)->nullable();
            $t->text('note')->nullable();


            // 👤 Audit & Status
            $t->bigInteger('cr_by')->nullable();
            $t->bigInteger('app_by')->nullable();
            $t->string('status', 32)->default('pending')->index();

            $t->timestamp('created_at')->useCurrent();
            $t->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $t->index(['trip_id','customer_id','income_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trip_incomes');
    }
};
