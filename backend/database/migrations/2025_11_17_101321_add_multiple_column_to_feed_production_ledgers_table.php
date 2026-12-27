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
        Schema::table('feed_production_ledgers', function (Blueprint $table) {
            $table->decimal('receiveQty', 12, 2)->after('lockQty')->nullable();
            $table->decimal('issueQty', 12, 2)->after('receiveQty')->nullable();
            $table->decimal('unitCost', 12, 2)->after('issueQty')->nullable();
            $table->string('batchNo')->after('unitCost')->nullable()->index();
            $table->date('expDate')->after('batchNo')->nullable()->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('feed_production_ledgers', function (Blueprint $table) {
            $table->dropColumn('receiveQty');
            $table->dropColumn('issueQty');
            $table->dropColumn('unitCost');
            $table->dropColumn('batchNo');
            $table->dropColumn('expDate');
        });
    }
};
