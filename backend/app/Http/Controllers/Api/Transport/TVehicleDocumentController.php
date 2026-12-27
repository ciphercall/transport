<?php

namespace App\Http\Controllers\Api\Transport;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transport\TVehicleDocumentRequest;
use App\Http\Resources\Transport\TVehicleDocumentResource;
use App\Models\TVehicleDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use App\Models\TVehicle;
class TVehicleDocumentController extends Controller
{
    // 🔍 List documents (with filter & pagination)
    public function index(Request $request)
    {
        $start_date = $request->start_date ?? now()->subYear()->format('Y-m-d');
        $end_date = $request->end_date ?? now()->format('Y-m-d');

        $query = TVehicleDocument::with('vehicle:id,tVehicleNo');

        // if ($request->filled('vehicleId')) {
        //     $query->where('vehicleId', $request->vehicleId);
        // }

        if ($request->filled('vehicleId')) {
            $vehicleIds = $request->input('vehicleId');

            $vehicleIds = is_array($vehicleIds)
                ? $vehicleIds
                : explode(',', $vehicleIds);

            $vehicleIds = collect($vehicleIds)
                ->map(fn ($id) => trim((string) $id))
                ->filter(fn ($id) => $id !== '' && strtolower($id) !== 'all' && $id !== '__ALL__')
                ->map(fn ($id) => (int) $id)
                ->unique()
                ->values()
                ->all();

            if (!empty($vehicleIds)) {
                $query->whereIn('vehicleId', $vehicleIds);
            }
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        // if ($request->filled('status')) {
        //     $query->where('status', $request->status);
        // }

        if ($start_date && $end_date) {
            $query->whereBetween('issueDate', [$start_date, $end_date]);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('docNo', 'ILIKE', "%$s%")
                  ->orWhere('reference', 'ILIKE', "%$s%");
            });
        }


         /*
    |--------------------------------------------------------------------------
    | Status Count - all filtered data wise, without status filter
    |--------------------------------------------------------------------------
    */
    $statusCounts = (clone $query)
    ->select('status')
    ->selectRaw('COUNT(*) as total')
    ->groupBy('status')
    ->pluck('total', 'status')
    ->map(fn ($total) => (int) $total)
    ->toArray();

    $totalStatus = ['all' => array_sum($statusCounts)] + $statusCounts;

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $docs = $query->orderByDesc('id')
                      ->paginate($request->get('limit', 20));

        // return TVehicleDocumentResource::collection($docs);
        return TVehicleDocumentResource::collection($docs)->additional([
            'meta' => [
                'totalStatus' => $totalStatus,
            ],
        ]);
    }

    // 🆕 Store document
    public function store(Request $r)
    {
        DB::beginTransaction();

        try {
            $vehicle = TVehicle::find($r->vehicleId);

            if (!$vehicle) {
                return response()->json(['success' => false, 'message' => 'Vehicle not found'], 404);
            }

            $vehicleNo = str_replace([' ', '/', '\\'], '-', $vehicle->tVehicleNo);
            $docType   = str_replace([' ', '/', '\\'], '-', strtolower($r->type));
            $today     = now()->format('Y-m-d');

            $filePath = null;

            // Handle file upload
            if ($r->hasFile('file')) {
                $file = $r->file('file');
                $ext  = strtolower($file->getClientOriginalExtension());

                $allowed = ['pdf', 'jpg', 'jpeg', 'png', 'webp'];
                if (!in_array($ext, $allowed)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Invalid file type. Only PDF/JPG/PNG allowed.',
                    ], 422);
                }

                $fileName = "{$docType}_{$today}_" . uniqid() . ".{$ext}";

                // folder: vehicle_docs/1212/fitness/
                $folder = "vehicle_docs/{$vehicleNo}/{$docType}";

                // storeAs() used to return false and be persisted as a
                // "successful" upload whose file never existed; refuse to save
                // a record without its file.
                $filePath = \App\Support\StorageGuard::storeAs($file, $folder, $fileName);
            }

            $doc = TVehicleDocument::create([
                'vehicleId'          => $r->vehicleId,
                'type'               => $r->type,
                'docNo'              => $r->docNo,
                'issueDate'          => $r->issueDate,
                'expiryDate'         => $r->expiryDate,
                'reminderDaysBefore' => $r->reminderDaysBefore,
                'reference'          => $r->reference,
                'filePath'           => $filePath,
                'notes'              => $r->notes,
                'crBy'               => auth()->id(),
                'status'             => 'valid',
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Vehicle document stored successfully.',
                'data'    => $doc,
            ], 201);

        } catch (\Throwable $e) {
            DB::rollBack();

            if ($e instanceof \App\Support\StorageWriteFailedException
                || $e instanceof \App\Support\StorageUnlinkedException) {
                return \App\Support\ApiError::storage($e);
            }

            return \App\Support\ApiError::from(
                $e,
                'VEHICLE_DOCUMENT_UPLOAD_FAILED',
                'The vehicle document could not be saved. Please try again.'
            );
        }
    }



    // 📄 Show one document
    public function show($id)
    {
        try {
            $doc = TVehicleDocument::with('vehicle:id,tVehicleNo')->findOrFail($id);

            return new TVehicleDocumentResource($doc);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return \App\Support\ApiError::notFound('That vehicle document could not be found. It may have been deleted.');
        } catch (\Throwable $e) {
            return \App\Support\ApiError::from(
                $e,
                'VEHICLE_DOCUMENT_FETCH_FAILED',
                'The vehicle document could not be loaded. Please try again.'
            );
        }
    }

    public function update(Request $r, $id)
    {
        DB::beginTransaction();

        try {
            $doc = TVehicleDocument::find($id);

            if (!$doc) {
                return response()->json([
                    'success' => false,
                    'message' => 'Document not found'
                ], 404);
            }

            // -----------------------------------------------------
            // 1️⃣ Load vehicle info for folder name
            // -----------------------------------------------------
            $vehicle = TVehicle::find($r->vehicleId ?? $doc->vehicleId);

            $vehicleNo = $vehicle?->tVehicleNo
                ?: ($vehicle?->chassisNumber
                    ?: 'Vehicle-' . ($vehicle?->id ?? 'NA'));

            $safeVehicle = str_replace([' ', '/', '\\'], '-', $vehicleNo);

            // -----------------------------------------------------
            // 2️⃣ Type Folder
            // -----------------------------------------------------
            $docType = strtolower($r->type ?? $doc->type);
            $safeType = str_replace([' ', '/', '\\'], '-', $docType);

            // Main folder example:
            // storage/app/public/vehicle_docs/DHA-1234/fitness/
            $typeFolder = "vehicle_docs/{$safeVehicle}/{$safeType}";

            Storage::disk('public')->makeDirectory($typeFolder);

            // Keep old file path
            $filePath = $doc->filePath;

            // -----------------------------------------------------
            // 3️⃣ Handle new file upload (replace old)
            // -----------------------------------------------------
            if ($r->hasFile('file')) {

                $file = $r->file('file');
                $ext  = strtolower($file->getClientOriginalExtension());

                $allowed = ['pdf', 'jpg', 'jpeg', 'png', 'webp'];
                if (!in_array($ext, $allowed)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Only PDF, JPG, PNG, WEBP files allowed'
                    ], 415);
                }

                // Delete old file
                if ($filePath && Storage::disk('public')->exists($filePath)) {
                    Storage::disk('public')->delete($filePath);
                }

                // New unique file name
                $fileName = "{$safeVehicle}_{$safeType}_" . now()->format('Ymd_His') . "_" . uniqid() . ".{$ext}";

                // Upload new file inside folder
                $filePath = $file->storeAs($typeFolder, $fileName, 'public');
            }

            // -----------------------------------------------------
            // 4️⃣ Update database record
            // -----------------------------------------------------
            $doc->update([
                'vehicleId'          => $r->vehicleId ?? $doc->vehicleId,
                'type'               => $docType,
                'docNo'              => $r->docNo ?? $doc->docNo,
                'issueDate'          => $r->issueDate ?? $doc->issueDate,
                'expiryDate'         => $r->expiryDate ?? $doc->expiryDate,
                'reminderDaysBefore' => $r->reminderDaysBefore ?? $doc->reminderDaysBefore,
                'reference'          => $r->reference ?? $doc->reference,
                'notes'              => $r->notes ?? $doc->notes,
                'status'             => $r->status ?? $doc->status,
                'filePath'           => $filePath,
                'appBy'              => $r->appBy ?? $doc->appBy,
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Vehicle document updated successfully.',
                'data'    => $doc->refresh(),  // return updated record
            ], 200);

        } catch (\Throwable $e) {

            DB::rollBack();

            if ($e instanceof \App\Support\StorageWriteFailedException
                || $e instanceof \App\Support\StorageUnlinkedException) {
                return \App\Support\ApiError::storage($e);
            }

            return \App\Support\ApiError::from(
                $e,
                'VEHICLE_DOCUMENT_UPDATE_FAILED',
                'The vehicle document could not be updated. Please try again.'
            );
        }
    }


    /**
     * ⚙️ STATUS UPDATE — quick update for status only
     */
    public function statusUpdateOld(Request $r, $id)
    {
        DB::beginTransaction();
        try {
            $doc = TVehicleDocument::find($id);
            if (!$doc) {
                return response()->json(['success' => false, 'message' => 'Document not found'], 404);
            }

            $doc->status = $r->status;
            $doc->appBy  = auth()->id() ?? $r->appBy;
            $doc->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Document status updated successfully.',
                'data'    => [
                    'id' => $doc->id,
                    'status' => $doc->status,
                ]
            ], 200);
        } catch (\Throwable $e) {
            DB::rollBack();
            return \App\Support\ApiError::from(
                $e,
                'VEHICLE_DOCUMENT_STATUS_FAILED',
                'The document status could not be updated. Please try again.'
            );
        }
    }


    public function updateStatus(Request $r, $id)
    {
        $doc = TVehicleDocument::findOrFail($id);
        $doc->status = $r->status ?? 'pending';
        $doc->appBy  = auth()->id() ?? $r->appBy;
        $doc->save();

        return response()->json([
            'message' => 'Status updated successfully',
            'data' => new TVehicleDocumentResource($doc)
        ]);
    }


    // 🗑️ Delete document (soft delete)
    public function destroy($id)
    {
        $doc = TVehicleDocument::findOrFail($id);
        $doc->delete();

        return response()->json(['message' => 'Document deleted successfully']);
    }
}
