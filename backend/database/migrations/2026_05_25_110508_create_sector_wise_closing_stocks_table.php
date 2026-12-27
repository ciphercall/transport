<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sector_wise_closing_stocks', function (Blueprint $table) {
            $table->id();

            // latest/source feed_stock id
            $table->unsignedBigInteger('stockId')->nullable();

            $table->unsignedBigInteger('productId');
            $table->unsignedBigInteger('categoryId')->nullable();
            $table->unsignedBigInteger('subCategoryId')->nullable();
            $table->unsignedBigInteger('childCategoryId')->nullable();
            $table->unsignedBigInteger('sectorId');

            $table->unsignedInteger('batchCount')->default(0);

            // total closing balance qty from feed_stocks.closing
            $table->decimal('totalBalanceQty', 14, 2)->default(0);

            // weighted average price
            $table->decimal('avgPrice', 14, 4)->default(0);

            // total stock value = closing * unitCost
            $table->decimal('totalPrice', 16, 2)->default(0);

            $table->timestamps();

            $table->foreign('stockId')
                ->references('id')
                ->on('feed_stocks')
                ->nullOnDelete();

            $table->foreign('productId')
                ->references('id')
                ->on('products')
                ->restrictOnDelete();

            $table->foreign('categoryId')
                ->references('id')
                ->on('categories')
                ->nullOnDelete();

            $table->foreign('subCategoryId')
                ->references('id')
                ->on('sub_categories')
                ->nullOnDelete();

            $table->foreign('childCategoryId')
                ->references('id')
                ->on('child_categories')
                ->nullOnDelete();

            $table->foreign('sectorId')
                ->references('id')
                ->on('sectors')
                ->restrictOnDelete();

            // one summary row per sector + product
            $table->unique(['sectorId', 'productId'], 'swcs_sector_product_unique');

            $table->index('stockId');
            $table->index('productId');
            $table->index('sectorId');
            $table->index('categoryId');
            $table->index('subCategoryId');
            $table->index('childCategoryId');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sector_wise_closing_stocks');
    }
};