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
        Schema::table('trip_suspense_issues', function (Blueprint $table) {
            $table->decimal('settled_amount', 15, 2)->nullable()->after('advance_amount');
            $table->decimal('remaining_amount', 15, 2)->nullable()->after('settled_amount');
            $table->timestamp('settled_at')->nullable()->after('remaining_amount');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trip_suspense_issues', function (Blueprint $table) {
            $table->dropColumn([
                'settled_amount',
                'remaining_amount',
                'settled_at',
            ]);
        });
    }
};
