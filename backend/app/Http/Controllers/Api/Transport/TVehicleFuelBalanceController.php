<?php

namespace App\Http\Controllers\Api\Transport;
use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\TVehicleFuelBalanceResource;
use App\Models\TVehicleFuelBalance;
use Illuminate\Http\Request;

class TVehicleFuelBalanceController extends Controller
{
    public function index(Request $request)
    {
        $limit = (int) $request->get('limit', 25);
        $limit = $limit > 100 ? 100 : ($limit < 1 ? 25 : $limit);

        $rows = TVehicleFuelBalance::query()
            ->from('vehicle_fuel_balances as vfb')
            ->leftJoin('t_vehicles as tv', 'tv.id', '=', 'vfb.vehicle_id')
            ->select([
                'vfb.id',
                'vfb.vehicle_id',
                'vfb.fuel_id',
                'vfb.current_qty',
                'vfb.avg_rate',
                'vfb.total_value',
                'vfb.last_trip_id',
                'vfb.last_issue_id',
                'vfb.last_external_fuel_detail_id',
                'vfb.status',
                'vfb.created_at',
                'vfb.updated_at',
                'tv.tVehicleNo as vehicle_no',
                'tv.numberPlate as number_plate',
            ])

            ->when($request->filled('vehicleId'), function ($q) use ($request) {
                $q->where('vfb.vehicle_id', $request->vehicleId);
            })

            ->when($request->filled('fuelId'), function ($q) use ($request) {
                $q->where('vfb.fuel_id', $request->fuelId);
            })

            ->when($request->filled('status'), function ($q) use ($request) {
                $q->where('vfb.status', $request->status);
            })

            ->when($request->filled('lastTripId'), function ($q) use ($request) {
                $q->where('vfb.last_trip_id', $request->lastTripId);
            })

            ->orderByDesc('vfb.id')
            ->paginate($limit);

        return TVehicleFuelBalanceResource::collection($rows);
    }
}
