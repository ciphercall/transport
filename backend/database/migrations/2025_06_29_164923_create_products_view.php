<?php

use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // Deferred for fresh-install ordering: brands is created in 2025_11_13.
        // The view is created by 2025_11_28_000001_create_products_view.
    }

    public function down(): void
    {
        //
    }
};
