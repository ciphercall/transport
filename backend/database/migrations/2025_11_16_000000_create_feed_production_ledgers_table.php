<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('feed_production_ledgers')) {
            return;
        }

        Schema::create('feed_production_ledgers', function (Blueprint $table) {
            $table->id();
            $table->bigInteger('sectorId')->nullable()->index();
            $table->bigInteger('productId')->nullable()->index();
            $table->bigInteger('flockId')->nullable()->index();
            $table->string('transactionId')->nullable();
            $table->string('trType')->nullable();
            $table->date('date')->nullable();
            $table->decimal('qty', 12, 2)->nullable();
            $table->decimal('closingBalance', 12, 2)->nullable();
            $table->double('lockQty')->nullable()->default(0);
            $table->text('remarks')->nullable();
            $table->unsignedBigInteger('appBy')->nullable();
            $table->string('status')->nullable()->default('pending');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('feed_production_ledgers');
    }
};
