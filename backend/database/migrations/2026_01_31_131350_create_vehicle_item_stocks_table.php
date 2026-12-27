<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('vehicle_item_stocks', function (Blueprint $table) {
            $table->bigIncrements('id');

            $table->unsignedBigInteger('company_id')->index();
            $table->unsignedBigInteger('vehicle_id')->index(); // t_vehicles.id
            $table->unsignedBigInteger('category_id')->index();
            $table->unsignedBigInteger('sub_category_id')->index();
            $table->unsignedBigInteger('child_category_id')->index();
            $table->unsignedBigInteger('product_id')->index(); // products.id
            $table->string('usage_type', 32)->index();//vehicle_personal_item,personal_item,both,others

            $table->decimal('qty', 12, 2)->default(0);

            $table->string('status', 24)->default('active')->index(); // active|inactive
            $table->timestamps();

            $table->unique(['vehicle_id', 'product_id'], 'vehicle_item_stocks_unique');

            $table->foreign('vehicle_id')->references('id')->on('t_vehicles')->cascadeOnDelete();
            $table->foreign('category_id')->references('id')->on('categories')->restrictOnDelete();
            $table->foreign('sub_category_id')->references('id')->on('sub_categories')->restrictOnDelete();
            $table->foreign('child_category_id')->references('id')->on('child_categories')->restrictOnDelete();
            $table->foreign('product_id')->references('id')->on('products')->restrictOnDelete();
            $table->foreign('company_id')->references('id')->on('companies')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicle_item_stocks');
    }
};