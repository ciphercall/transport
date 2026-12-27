<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Resources\Transport\FuelResource;
use App\Models\Fuel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FuelController extends Controller
{

    public function index()
    {
        $fue = Fuel::latest()->get();

        if($fue->isEmpty()){
            return response()->json(['success' => true, 'data' => [], 'meta' => ['total' => 0]], 200);
        }
        return FuelResource::collection($fue);
    }


    public function store(Request $request)
    {
        DB::beginTransaction();
        try {
            $request->merge(['crBy' => auth()->user()->id]);
            $row = Fuel::create($request->all());
            DB::commit();
            return response()->json(['success' => true, 'data' => new FuelResource($row)]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }

    }
    public function show($id)
    {
        $row = Fuel::findOrFail($id);
        return new FuelResource($row);
    }


    public function update(Request $request, string $id)
    {
        DB::beginTransaction();
        try {
            $row = Fuel::findOrFail($id);
            $request->merge(['appBy' => auth()->user()->id]);
            $row->update(attributes: $request->all());
            DB::commit();
            return response()->json(['success' => true, 'data' => new FuelResource($row)]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }


    public function destroy(string $id)
    {
        $row = Fuel::find($id);
        if (!$row) {
            return response()->json(['message' => 'Fuel not found'], 404);
        }
        $row->delete();
        return response()->json([
            'message' => 'Fuel deleted successfully',
        ],200);
    }
}