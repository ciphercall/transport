<?php

return [
    'enabled' => (bool) env('PCNS_ENABLED', false),
    'sandbox' => (bool) env('PCNS_SANDBOX', true),
    'app' => env('PCNS_APP_CODE', 'transport'),
    'origin' => env('PCNS_FRONTEND_ORIGIN', 'http://127.0.0.1:5173'),
];
