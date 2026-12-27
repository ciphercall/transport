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
        Schema::create('t_vehicle_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicleId')->nullable()->constrained('t_vehicles')->nullOnDelete();
            $table->enum('type', [
                'registration','fitness','route_permit','tax_token','noc',
                'import_documents','pollution','lease_agreement','other'
            ])->nullable()->index();
            $table->string('docNo', 128)->nullable();
            $table->date('issueDate')->nullable()->index();
            $table->date('expiryDate')->nullable()->index();
            $table->unsignedSmallInteger('reminderDaysBefore')->default(30)->index();
            $table->string('reference', 190)->nullable();
            $table->string('filePath', 1024)->nullable();
            $table->longText('notes')->nullable();
            $table->bigInteger('crBy')->nullable();
            $table->bigInteger('appBy')->nullable();
            $table->enum('status', ['valid','expired','pending','unknown'])
                  ->default('valid')->nullable()->index();
            $table->softDeletes();
            $table->timestamps();
        });
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('t_vehicle_documents');
    }
};