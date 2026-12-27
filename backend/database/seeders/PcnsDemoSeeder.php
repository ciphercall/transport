<?php

namespace Database\Seeders;

use App\Pcns\Events;
use App\Pcns\Outbox;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;

class PcnsDemoSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local') || DB::getDatabaseName() !== 'transport_for') {
            throw new RuntimeException('PCNS demo data is only available in the local transport_for database.');
        }

        foreach (['users', 'companies', 't_vehicles', 't_trips', 'trip_suspense_settlements', 'pcns_notifications', 'pcns_events'] as $table) {
            if (! Schema::hasTable($table)) {
                throw new RuntimeException("Required table is missing: {$table}. Run local migrations first.");
            }
        }

        $admin = DB::table('users')->where('isSuperAdmin', '1')->where('status', 1)->orderBy('id')->first();
        if (! $admin) {
            throw new RuntimeException('A local active Super Admin is required before seeding PCNS demo data.');
        }

        DB::transaction(function () use ($admin): void {
            DB::table('t_trips')->update([
                'status' => 'draft',
                'updated_at' => now(),
            ]);

            $company = DB::table('companies')->whereNull('deleted_at')->orderBy('id')->first();
            if (! $company) {
                $companyId = DB::table('companies')->insertGetId([
                    'nameEn' => 'PCNS Local Demo Transport',
                    'status' => 'approved',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            } else {
                $companyId = $company->id;
            }

            $vehicle = DB::table('t_vehicles')->where('tVehicleNo', 'PCNS-DEMO-1')->first();
            if (! $vehicle) {
                $vehicleId = DB::table('t_vehicles')->insertGetId([
                    'tVehicleNo' => 'PCNS-DEMO-1',
                    'regNo' => 'PCNS-DEMO-1',
                    'numberPlate' => 'PCNS-DEMO-1',
                    'companyId' => $companyId,
                    'ownership' => 'owned',
                    'status' => 'active',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            } else {
                $vehicleId = $vehicle->id;
            }

            $trip = DB::table('t_trips')->where('voucherNumber', 'PCNS-DEMO-1')->first();
            if (! $trip) {
                $tripId = DB::table('t_trips')->insertGetId([
                    'companyId' => $companyId,
                    'tripType' => 'Company Pick & Drop',
                    'voucherNumber' => 'PCNS-DEMO-1',
                    'challanNumber' => 'PCNS-DEMO-1',
                    'tripTitle' => 'PCNS notification test trip',
                    'vehicleArrangement' => 'ownVehicle',
                    'vehicleId' => $vehicleId,
                    'vehicleNumber' => 'PCNS-DEMO-1',
                    'goods' => 'Demo transport',
                    'qty' => 1,
                    'customerName' => 'Local Demo',
                    'status' => 'draft',
                    'createdBy' => $admin->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            } else {
                $tripId = $trip->id;
            }

            $settlementId = DB::table('trip_suspense_settlements')
                ->where('trip_id', $tripId)
                ->where('note', 'PCNS local demo')
                ->value('id');

            if (! $settlementId) {
                $settlementId = DB::table('trip_suspense_settlements')->insertGetId([
                    'trip_id' => $tripId,
                    'vehicle_id' => $vehicleId,
                    'settlement_date' => today(),
                    'status' => 'pending',
                    'note' => 'PCNS local demo',
                    'cr_by' => $admin->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $record = Events::settlement($settlementId);
                if ($record) {
                    Outbox::emit('transport.trip.settlement_pending', $record);
                }
            }

            $this->command?->info("PCNS demo trip PCNS-DEMO-1 is ready with pending settlement #{$settlementId}.");
            $this->command?->line('Open the settlement, change its status, then check Notifications.');
        });
    }
}
