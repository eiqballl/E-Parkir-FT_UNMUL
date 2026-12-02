<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ParkingAreaController;
use App\Http\Controllers\Api\SupportReportController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout']);
});

Route::prefix('parking')->group(function () {
    Route::get('/areas', [ParkingAreaController::class, 'index']);
    Route::get('/areas/{slug}', [ParkingAreaController::class, 'show']);
    Route::get('/areas/{slug}/trends', [ParkingAreaController::class, 'trends']);
});

Route::post('/support/reports', [SupportReportController::class, 'store']);
