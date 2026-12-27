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
        Schema::create('setting_areas', function (Blueprint $table) {
            $table->bigIncrements('id');

            // 📍 Area basic info
            $table->string('area_name_en', 255)->nullable()->comment('English name of area');
            $table->string('area_name_bn', 255)->nullable()->comment('Bangla name of area');
            $table->string('type', 64)->nullable()->comment('Type: depot / hatchery / salesPoint / farm / office / others');
            // 🔗 Hierarchical location mapping
            $table->bigInteger('division_id')->nullable();
            $table->bigInteger('district_id')->nullable();
            $table->bigInteger('thana_id')->nullable();
            $table->bigInteger('union_id')->nullable();

            // 🧭 Optional coordinates
            $table->decimal('latitude', 10, 6)->nullable();
            $table->decimal('longitude', 10, 6)->nullable();

            // 🗒️ Contact and address
            $table->string('address', 255)->nullable();


            // 🏢 Company/sector mapping (if multi-company system)
            $table->bigInteger('company_id')->nullable()->comment('Optional: company mapping');
            $table->bigInteger('sector_id')->nullable()->comment('Optional: sector mapping');

            // 👤 Audit info
            $table->bigInteger('cr_by')->nullable()->comment('Created by');
            $table->bigInteger('app_by')->nullable()->comment('Approved by');
            $table->string('status', 32)->default('active')->index();

            // 🕒 Timestamps
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('setting_areas');
    }
};
