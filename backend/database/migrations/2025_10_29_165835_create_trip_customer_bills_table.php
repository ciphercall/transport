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
        Schema::create('trip_customer_bills', function (Blueprint $t) {
            $t->bigIncrements('id');

            // 🔗 Foreign Keys
            $t->foreignId('trip_id')
                ->constrained('t_trips')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();

            $t->bigInteger('customer_id')->index();

            $t->unsignedBigInteger('head_id')
                ->index();

            // 📅 Bill info
            $t->date('date');
            $t->string('voucher_number', 64)->nullable();
            $t->decimal('amount', 14, 2);
            $t->text('note')->nullable();

            // 👤 Audit columns
            $t->bigInteger('cr_by')->nullable();
            $t->bigInteger('app_by')->nullable();
            $t->string('status', 32)->default('pending')->index();

            // 🕒 Automatic timestamps
            $t->timestamp('created_at')->useCurrent();
            $t->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            // ⚡ Performance indexes
            $t->index(['trip_id', 'customer_id', 'date','head_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trip_customer_bills');
    }
};
