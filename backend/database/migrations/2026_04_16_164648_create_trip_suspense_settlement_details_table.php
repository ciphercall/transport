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
        Schema::create('trip_suspense_settlement_details', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('settlement_id');
            $table->string('source_type', 100)->nullable(); // suspense_issue, trip_expense, trip_fuel
            $table->unsignedBigInteger('source_id')->nullable();
            $table->decimal('amount', 15, 2)->default(0);
            $table->text('note')->nullable();
            $table->timestamps();

            $table->foreign('settlement_id')
                ->references('id')
                ->on('trip_suspense_settlements')
                ->onDelete('cascade');

            $table->index('settlement_id');
            $table->index(['source_type', 'source_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trip_suspense_settlement_details');
    }
};