<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

Route::get('/qr/zone', function (Request $request) {
    $zoneId = (int) $request->query('zone_id');
    if (!$zoneId) {
        return redirect()->away(env('FRONTEND_URL', 'http://localhost:5173').'/declare-found');
    }
    $zone = DB::table('zones')->where('id', $zoneId)->first();
    if (!$zone) {
        return redirect()->away(env('FRONTEND_URL', 'http://localhost:5173').'/declare-found');
    }
    $frontend = rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/');
    $url = $frontend.'/declare-found?event_id='.($zone->event_id ?? '').'&zone_id='.$zone->id;
    return redirect()->away($url);
});

Route::get('/{any}', function () {
    return view('app');
})->where('any', '.*');
