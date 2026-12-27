<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {

            if (!Schema::hasColumn('products', 'usage_type')) {
                // maintenance_part | vehicle_personal_item | both | general
                $table->string('usage_type', 32)->default('general')->index()->after('sn');//vehicle_personal_item,personal_item,both,others
            }

            if (!Schema::hasColumn('products', 'is_consumable')) {
                // rope/cloth = true, jack/mobile = false
                $table->boolean('is_consumable')->default(false)->index()->after('usage_type');
            }

        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            if (Schema::hasColumn('products', 'is_consumable')) $table->dropColumn('is_consumable');
            if (Schema::hasColumn('products', 'usage_type')) $table->dropColumn('usage_type');
        });
    }
};
