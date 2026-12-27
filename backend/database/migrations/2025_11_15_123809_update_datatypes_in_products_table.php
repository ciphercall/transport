
<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {

            // 🧹 DROP old columns
            if (Schema::hasColumn('products', 'sn')) {
                $table->dropColumn('sn');
            }

            if (Schema::hasColumn('products', 'qrCode')) {
                $table->dropColumn('qrCode');
            }

            if (Schema::hasColumn('products', 'addBrandName')) {
                $table->dropColumn('addBrandName');
            }
        });

        // ➕ ADD columns again with new types
        Schema::table('products', function (Blueprint $table) {
            $table->boolean('sn')->default(false)->after('productType');
            $table->boolean('qrCode')->default(false)->after('sn');
            $table->bigInteger('addBrandName')->nullable()->after('childCategoryId');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {

            // rollback: drop the new ones
            $table->dropColumn(['sn', 'qrCode', 'addBrandName']);

            // add old structure as varchar again (optional)
            $table->string('sn', 255)->nullable();
            $table->string('qrCode', 255)->nullable();
            $table->string('addBrandName', 255)->nullable();
        });
    }
};
