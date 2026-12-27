<?php

namespace App\Http\Controllers\Api\Integration;

use App\Http\Controllers\Controller;
use App\Services\Integration\ScmTransportMasterSyncService;
use Illuminate\Http\JsonResponse;
use Throwable;
use Illuminate\Support\Facades\Cache;
class ScmTransportMasterSyncController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | SCM API GET count preview
    |--------------------------------------------------------------------------
    */
    public function preview(
        ScmTransportMasterSyncService $service
    ): JsonResponse {
        try {
            $result = $service->preview();

            return response()->json(
                $result,
                200
            );
        } catch (Throwable $e) {
            report($e);

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | SCM API GET --> Transport DB sync
    |--------------------------------------------------------------------------
    */
    public function sync(
        ScmTransportMasterSyncService $service
    ): JsonResponse {
        $lock = Cache::lock(
            'scm-transport-master-login-sync',
            300
        );

        if (!$lock->get()) {
            return response()->json([
                'success' => false,
                'message' =>
                    'SCM sync is already running by another user.',
            ], 409);
        }

        try {
            $result = $service->sync();

            return response()->json(
                $result,
                200
            );
        } catch (Throwable $e) {
            report($e);

            return \App\Support\ApiError::from($e, 'REQUEST_FAILED', 'The request could not be completed. If this keeps happening, contact support.', 500);
        } finally {
            $lock->release();
        }
    }
}