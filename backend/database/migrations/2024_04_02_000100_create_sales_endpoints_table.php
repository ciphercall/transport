<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('sales_endpoints')) {
            return;
        }

        Schema::create('sales_endpoints', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('companyId')->nullable()->index();
            $table->string('name')->nullable();
            $table->string('type')->nullable();
            $table->boolean('isActive')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sales_endpoints');
    }
};
