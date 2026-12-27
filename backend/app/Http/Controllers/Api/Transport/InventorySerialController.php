<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\InventorySerialResource;
use App\Models\InventorySerial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InventorySerialController extends Controller
{

    public function index(Request $r)
    {
        $q = InventorySerial::query();

        if ($r->sector_id) $q->where('sector_id', $r->sector_id);
        if ($r->product_id) $q->where('product_id', $r->product_id);
        if ($r->status) $q->where('status', $r->status);

        $limit = $r->limit ?? 50;
        $rows = $q->latest('id')->paginate($limit);
        return InventorySerialResource::collection($rows);
    }


    // 🔹 Create
    public function store(Request $r)
    {
        DB::beginTransaction();
        try {
            $row = InventorySerial::create($r->all());
            DB::commit();
            return response()->json(['success' => true, 'data' => new InventorySerialResource($row)]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    // 🔹 Get single
    public function show($id)
    {
        $row = InventorySerial::findOrFail($id);
        return new InventorySerialResource($row);
    }


    // 🔹 Update
    public function update(Request $r, $id)
    {
        DB::beginTransaction();
        try {
            $row = InventorySerial::findOrFail($id);
            $row->update($r->all());
            DB::commit();
            return response()->json(['success' => true, 'data' => new InventorySerialResource($row)]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    // 🔹 Delete
    public function destroy($id)
    {
        InventorySerial::where('id', $id)->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }


    // 🔹 Status Update
    public function updateStatus(Request $r, $id)
    {
        $row = InventorySerial::findOrFail($id);
        $row->status = $r->status ?? 'in_stock';
        $row->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data'    => new InventorySerialResource($row),
        ]);
    }
}
