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
        Schema::create('t_store_requests', function (Blueprint $table) {
            $table->id();
            $table->string('req_no', 50)->nullable()->unique();

            $table->unsignedBigInteger('company_id')->nullable()->index();
            $table->unsignedBigInteger('sector_id')->nullable()->index();
            $table->unsignedBigInteger('department_id')->nullable()->index();
            $table->unsignedBigInteger('vehicle_id')->nullable()->index();
            $table->unsignedBigInteger('maintenance_job_id')->nullable()->index();

            $table->unsignedBigInteger('source_warehouse_id')->nullable()->index();
            $table->unsignedBigInteger('destination_warehouse_id')->nullable()->index();

            $table->date('request_date')->nullable()->index();
            $table->date('needed_by_date')->nullable()->index();

            // sub-store / workshop / vehicle / employee / job / breakdown_van
            $table->string('destination_type', 30)->nullable()->index();

            // routine / scheduled_service / breakdown / accident / emergency / seasonal / others
            $table->string('request_type', 30)->nullable()->index();

            // low / medium / high / emergency
            $table->string('priority', 20)->nullable()->index();

            $table->string('purpose', 255)->nullable();
            $table->longText('remarks')->nullable();

            $table->unsignedBigInteger('requested_by')->nullable()->index();
            $table->unsignedBigInteger('checked_by')->nullable()->index();
            $table->unsignedBigInteger('approved_by')->nullable()->index();
            $table->unsignedBigInteger('store_review_by')->nullable()->index();
            $table->unsignedBigInteger('final_approved_by')->nullable()->index();

            $table->decimal('total_items', 15, 2)->nullable()->default(0);
            $table->decimal('total_requested_qty', 15, 2)->nullable()->default(0);
            $table->decimal('estimated_value', 15, 2)->nullable()->default(0);

            $table->text('rejection_reason')->nullable();

            // draft / pending / checked / approved / rejected / partially_issued / issued / received / closed / cancelled
            $table->string('status', 30)->nullable()->default('draft')->index();

            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_store_requests');
    }
};
