<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Requests\Transport\IssueTypeRequest;
use App\Http\Resources\Transport\IssueTypeResource;
use App\Models\IssueType;

class IssueTypeController extends Controller
{

     public function index(IssueTypeRequest $request)
    {
        $perPage = (int) $request->query('per_page', 50);
        $perPage = $perPage > 0 ? min($perPage, 200) : 50;

        $query = IssueType::query()->select([
            'id',
            'code',
            'name',
            'company_id',
            'category',
            'severity_default',
            'is_active',
            'sort_order',
            'description',
            'crBy',
            'appBy',
            'created_at',
            'updated_at',
            'deleted_at',
        ]);

        // company filter
        $query->when($request->filled('company_id'), fn($q) =>
            $q->where('company_id', $request->company_id)
        );

        // category filter
        $query->when($request->filled('category'), fn($q) =>
            $q->where('category', $request->category)
        );

        // code filter
        $query->when($request->filled('code'), fn($q) =>
            $q->where('code', 'ilike', '%' . trim($request->code) . '%')
        );

        // name filter
        // $query->when($request->filled('name'), fn($q) =>
        //     $q->where('name', 'ilike', '%' . trim($request->name) . '%')
        // );

        $query->when($request->filled('name'), function ($q) use ($request) {
            $q->where('id', (int) $request->name);
        });

        $query->orderByRaw('COALESCE(sort_order, 0)')
               ->orderByDesc('id');

        return IssueTypeResource::collection($query->paginate($perPage));
    }


    public function store(IssueTypeRequest $request): IssueTypeResource
    {
        $data = $request->only([
            'name',
            'company_id',
            'category',
            'severity_default',
            'is_active',
            'sort_order',
            'description',
            'crBy',
            'appBy',
        ]);

        if (array_key_exists('is_active', $data)) {
            $data['is_active'] = filter_var($data['is_active'], FILTER_VALIDATE_BOOLEAN);
        }

        $issueType = IssueType::create($data);

        return new IssueTypeResource($issueType);
    }



    public function show($id)
    {
        $data = IssueType::find($id);

        if (!$data) {
          return response()->json(['message' => 'Issue Type not found'], 404);
        }
        return new IssueTypeResource($data);
    }


    public function update(IssueTypeRequest $request, $id)
    {
        $issueType = IssueType::find($id);

        if (!$issueType) {
            return response()->json(['message' => 'Issue Type not found'], 404);
        }

        $data = $request->only([
            'name',
            'company_id',
            'category',
            'severity_default',
            'is_active',
            'sort_order',
            'description',
            'crBy',
            'appBy',
        ]);

        if (array_key_exists('is_active', $data)) {
            $data['is_active'] = filter_var($data['is_active'], FILTER_VALIDATE_BOOLEAN);
        }

        $issueType->update($data);

        return new IssueTypeResource($issueType->refresh());
    }



    public function destroy($id)
    {
        $data = IssueType::find($id);
        if (!$data) {
            return response()->json(['message' => 'Issue Type not found'], 404);
        }

        $data->delete();
        return response()->json([
            'message' => 'Issue Type deleted successfully',
        ],200);
    }
}