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
        Schema::create('t_fuels', function (Blueprint $table) {
            $table->id();
            $table->string('fuel_name')->nullable();
            $table->double('farm_price')->nullable();
            $table->double('outside_farm_price')->nullable();
            $table->double('head_office_price')->nullable();
            $table->double('outside_head_office_price')->nullable();
            $table->double('others')->nullable();
            $table->bigInteger(column: 'unitId')->nullable()->index();
            $table->bigInteger('crBy')->nullable();
            $table->bigInteger('appBy')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_fuels');
    }
};