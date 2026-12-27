<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('t_vehicle_maintenance_jobs', function (Blueprint $table) {
            $table->jsonb('productType')->nullable()->after('job_type');
        });

        // Existing old data backfill
        DB::table('t_vehicle_maintenance_jobs')
            ->orderBy('id')
            ->chunkById(200, function ($jobs) {
                $jobIds = $jobs->pluck('id')->all();

                $parts = DB::table('t_vehicle_maintenance_parts')
                    ->whereIn('maintenance_job_id', $jobIds)
                    ->whereNull('deleted_at')
                    ->whereNotNull('subCategoryId')
                    ->select('maintenance_job_id', 'subCategoryId')
                    ->get()
                    ->groupBy('maintenance_job_id');

                foreach ($jobs as $job) {
                    $ids = $parts->get($job->id, collect())
                        ->pluck('subCategoryId')
                        ->filter()
                        ->map(fn ($id) => (int) $id)
                        ->unique()
                        ->values()
                        ->all();

                    DB::table('t_vehicle_maintenance_jobs')
                        ->where('id', $job->id)
                        ->update([
                            'productType' => json_encode($ids),
                        ]);
                }
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('t_vehicle_maintenance_jobs', function (Blueprint $table) {
            $table->dropColumn('productType');
        });
    }
};