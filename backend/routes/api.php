<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ReportsController;
use App\Http\Controllers\DeclarationsController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\MatchesController;
use App\Http\Controllers\ZonesController;
use App\Http\Controllers\StaffController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\EventsController;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth.token:viewer,admin');

// Public or semi-public routes
Route::post('/lost-objects', [ReportsController::class, 'storeLostObject']);
Route::post('/found-objects/anonymous', [ReportsController::class, 'storeFoundObjectAnonymous']);
Route::get('/events', [EventsController::class, 'index']);
Route::get('/zones', [ZonesController::class, 'index']); // Controller handles access control
Route::get('/reports/{id}/media', [ReportsController::class, 'media'])->middleware('auth.token:admin,staff');
Route::get('/media/{id}', [ReportsController::class, 'mediaFile'])->name('media.signed')->middleware('signed');

// Endpoints nécessitant une authentification (viewer/admin)
Route::middleware('auth.token:viewer,admin')->group(function () {
    Route::post('/found-objects', [ReportsController::class, 'storeFoundObject']);
    Route::post('/lost-persons', [ReportsController::class, 'storeLostPerson']);
    Route::post('/found-persons', [ReportsController::class, 'storeFoundPerson']);
    Route::get('/my-declarations', [DeclarationsController::class, 'index']);
});

// Dashboard staff uniquement
Route::middleware('auth.token:staff')->group(function () {
    Route::get('/staff/dashboard', [StaffController::class, 'dashboard']);
});

// Dashboard admin uniquement
Route::middleware('auth.token:admin')->group(function () {
    Route::get('/admin/dashboard', [AdminController::class, 'dashboard']);
    // Route::get('/zones', [ZonesController::class, 'index']); // Moved to public scope
    Route::post('/zones', [ZonesController::class, 'store']);
    
    // Events management
    Route::post('/events', [EventsController::class, 'store']);
    Route::put('/events/{id}', [EventsController::class, 'update']);
    Route::delete('/events/{id}', [EventsController::class, 'destroy']);
    Route::get('/admin/event-reports', [AdminController::class, 'eventReports']);
    Route::get('/admin/notifications', [AdminController::class, 'notifications']);
    Route::post('/admin/whatsapp/send', [AdminController::class, 'sendWhatsApp']);

    // Anciennes routes staff fusionnées
    Route::post('/matches/validate', [MatchesController::class, 'validateDecision']);
    Route::get('/zones/qrcode', [ZonesController::class, 'qrcode']);
});

// Dashboard user (viewer) uniquement
Route::middleware('auth.token:viewer')->group(function () {
    Route::get('/user/dashboard', [UserController::class, 'dashboard']);
});

// Menu dynamique selon rôle
Route::middleware('auth.token:viewer,staff,admin')->get('/menu', [MenuController::class, 'items']);
