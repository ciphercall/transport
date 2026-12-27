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
        Schema::create('t_workshops', function (Blueprint $t) {
            $t->bigIncrements('id');

            // --- Basic Info ---

            $t->string('workshop_name', 255);
            $t->enum('workshop_type', ['company', 'external'])->default('company')->index();

            // --- Ownership / Partner Relation ---
            $t->foreignId('company_id')->nullable()
                ->constrained('companies')->nullOnDelete();
            $t->bigInteger('partner_id')->nullable();

            // --- Location & Contact ---
            $t->string('address', 255)->nullable();

            $t->string('division_name', 128)->nullable();
            $t->string('district_name', 128)->nullable();
            $t->string('thana_name', 128)->nullable();
            $t->decimal('latitude', 10, 6)->nullable();
            $t->decimal('longitude', 10, 6)->nullable();

            $t->string('contact_person', 128)->nullable();
            $t->string('contact_phone', 32)->nullable();
            $t->string('contact_email', 128)->nullable();


            $t->bigInteger('cr_by')->nullable();
            $t->bigInteger('app_by')->nullable();
            $t->string('status', 32)->default('active')->index();

            $t->text('note')->nullable();

            $t->timestamps();
            $t->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_workshops');
    }
};
