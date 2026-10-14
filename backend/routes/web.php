<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'success' => true,
    'message' => 'Raghuvar Foundation API',
    'data' => ['service' => 'backend', 'version' => 'v1'],
]));
