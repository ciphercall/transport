<?php

namespace App\Traits;

trait ApiResponses
{
  protected function ok($message = null, $data = null)
  {
    return $this->success($message, 200, $data);
  }

  protected function error($message = null, $error = null, $code = 500)
  {
    return response()->json([
      'status' => 'error',
      'message' => $message,
      'error' => $error
    ], $code);
  }

  protected function success($message, $code = 200, $data = null)
  {
    return response()->json([
      'status' => 'success',
      'message' => $message,
      'data' => $data
    ], $code);
  }
}
