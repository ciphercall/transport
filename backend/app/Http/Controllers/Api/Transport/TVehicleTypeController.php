<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\TVehicleTypeRequest;
use App\Http\Resources\Transport\TVehicleTypeResource;
use App\Models\TVehicleType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
class TVehicleTypeController extends Controller
{

    public function index00()
    {
        $bnd = TVehicleType::latest()->get();

        if($bnd->isEmpty()){
            return response()->json(['success' => true, 'data' => [], 'meta' => ['total' => 0]], 200);
        }
        return TVehicleTypeResource::collection($bnd);
    }

    public function index(Request $r)
    {
        $q = TVehicleType::query();

        // if ($r->name) $q->where('name', $r->name);
        // if ($r->name) {
        //     $q->where('name', 'like', '%' . $r->name . '%');
        // }

        if ($r->name) $q->where('name', $r->name);


        $limit = $r->limit ?? 50;
        $areas = $q->latest('id')->paginate($limit);

        return TVehicleTypeResource::collection($areas);
    }


      public function store(TVehicleTypeRequest $request)
      {
          DB::beginTransaction();

          try {

              foreach ($request->products as $item) {

                  TVehicleType::create([
                      'name' => $request->name,
                      'company_id' => $request->company_id,
                      'product_id' => $item['product_id'],
                      'qty' => $item['qty'],
                      'batch_no' => $item['batch_no'] ?? null,
                  ]);

              }

              DB::commit();

              return response()->json([
                  'message' => 'Multiple products saved successfully'
              ], 200);

          } catch (\Exception $e) {
              DB::rollBack();

              return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
          }
      }

      public function show($id)
      {
          $bnd = TVehicleType::find($id);

          if (!$bnd) {
            return response()->json(['message' => 'TVehicleType not found'], 404);
          }
          return new TVehicleTypeResource($bnd);
      }



    public function update(Request $r, $id)
    {
        $data = TVehicleType::findOrFail($id);
        $data->update($r->all());
        return response()->json(['message' => 'Updated successfully', 'data' => new TVehicleTypeResource($data)]);
    }



    public function destroy($id)
    {
        $data = TVehicleType::find($id);
        if (!$data) {
            return response()->json(['message' => 'T Vehicle Type not found'], 404);
        }

        $data->delete();
        return response()->json([
            'message' => 'T Vehicle Type deleted successfully',
        ],200);
    }
}
