<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\BrandRequest;
use App\Http\Resources\Transport\BrandResource;
use App\Models\Brand;
use Illuminate\Http\Request;

class BrandController extends Controller
{

    public function index()
    {
        $bnd = Brand::latest()->get();

        if($bnd->isEmpty()){
            return response()->json(['success' => true, 'data' => [], 'meta' => ['total' => 0]], 200);
        }
        return BrandResource::collection($bnd);
    }


    public function store(BrandRequest $request)
    {
        try {
            $bnd = new Brand();
            $bnd->name = $request->name;
            $bnd->contactNumber = $request->contactNumber;
            $bnd->description = $request->description;

            $bnd->save();
            return response()->json([
              'message' => 'Brand created successfully',
              'data' => new BrandResource($bnd),
            ], 200);
          } catch (\Exception $e) {
            // Handle the exception here
            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
          }
      }

    public function show($id)
    {
        $bnd = Brand::find($id);

        if (!$bnd) {
          return response()->json(['message' => 'Brand not found'], 404);
        }
        return new BrandResource($bnd);
    }


    public function update(BrandRequest $request, $id)
    {
        $bnd = Brand::find($id);

        $bnd->update([
            'name' => $request->name,
            'contactNumber' => $request->contactNumber,
            'description' => $request->description,
        ]);

        return response()->json([
            'message' => 'Brand updated successfully',
            'data' => new BrandResource($bnd),
        ],200);
    }


    public function destroy($id)
    {
        $bnd = Brand::find($id);
        if (!$bnd) {
            return response()->json(['message' => 'Brand not found'], 404);
        }

        $bnd->delete();
        return response()->json([
            'message' => 'Brand deleted successfully',
        ],200);
    }
}