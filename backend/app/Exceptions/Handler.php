<?php

namespace App\Exceptions;

use App\Support\ApiError;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\JsonResponse;
use Throwable;

/**
 * All API errors flow through App\Support\ApiError so the client gets one
 * envelope: { success:false, code, message, errors?, request_id }.
 *
 * Previously a ValidationException was reported as HTTP 500 with
 * "The given data was invalid." and no field errors, because it is not an
 * HttpException and the handler fell through to the generic branch.
 */
class Handler extends ExceptionHandler
{
    /**
     * The list of the inputs that are never flashed to the session on validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    public function register(): void
    {
        $this->reportable(function (Throwable $e) {
            // Default reporting is enough; kept explicit so 5xx paths log.
        });

        $this->renderable(function (Throwable $exception, $request) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return ApiError::handle($exception, $request);
            }

            return null;
        });
    }

    /**
     * Kept for backwards compatibility with any direct callers.
     */
    public function handleApiException(Throwable $exception): JsonResponse
    {
        return ApiError::handle($exception, request())
            ?? ApiError::from($exception);
    }
}
