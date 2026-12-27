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
        Schema::create('trip_supplier_bills', function (Blueprint $t) {
            $t->bigIncrements('id');

            // 🔗 Foreign Keys
            $t->foreignId('trip_id')
                ->constrained('t_trips')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();

            $t->bigInteger('supplierId')->index();

            $t->unsignedBigInteger('head_id')->index();

            // 📅 Bill Details
            $t->date('date');
            $t->string('voucher_number', 64)->nullable();
            $t->decimal('amount', 14, 2);
            $t->text('note')->nullable();

            // 👤 Audit
            $t->bigInteger('cr_by')->nullable()->comment('Created by');
            $t->bigInteger('app_by')->nullable()->comment('Approved by');
            $t->string('status', 32)->default('pending')->index();

            // 🕒 Default timestamps
            $t->timestamp('created_at')->useCurrent();
            $t->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            // ⚡ Index for faster query
            $t->index(['trip_id', 'supplierId', 'date','head_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trip_supplier_bills');
    }
};
