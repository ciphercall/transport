<?php

use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // Deferred for fresh-install ordering: the feed_stocks quantity/cost
        // columns are added in 2025_11_17. The view is created by
        // 2025_11_28_000000_create_view_feed_stocks_details.
    }

    public function down(): void
    {
        //
    }
};
