<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Enums\Role;

class ZonesController extends Controller
{
    public function index(Request $request)
    {
        // Allow public access for zones if filtered by event, otherwise restricted
        $eventId = $request->query('event_id');
        
        if (!$eventId) {
            $user = $this->currentUser($request) ?? $this->resolveUserFromToken($request);
            if (!$user || !in_array($user->role, [Role::Admin, Role::Staff], true)) {
                return response()->json(['message' => 'Forbidden'], 403);
            }
        }

        $query = DB::table('zones');

        if ($eventId) {
            $query->where('event_id', $eventId);
        }

        $zones = $query->orderByDesc('created_at')->get();
        return response()->json($zones);
    }

    public function store(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || $user->role !== Role::Admin) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $data = $request->validate([
            'name' => ['required', 'string'],
            'code' => ['required', 'string'],
            'description' => ['nullable', 'string'],
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
        ]);

        // Check uniqueness of code within the event scope if event_id is present
        // Or globally if we want to enforce global uniqueness (let's stick to global unique code for simplicity for now, 
        // or just let the DB constraint handle it if it's unique globally).
        // The migration has $table->string('code')->unique(); so it is global.

        $id = DB::table('zones')->insertGetId([
            'name' => $data['name'],
            'code' => $data['code'],
            'description' => $data['description'] ?? null,
            'event_id' => $data['event_id'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['id' => $id]);
    }

    public function qrcode(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || !in_array($user->role, [Role::Admin, Role::Staff], true)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $zoneId = (int)$request->query('zone_id');
        $zone = DB::table('zones')->where('id', $zoneId)->first();
        if (!$zone) {
            return response()->json(['message' => 'Zone not found'], 404);
        }

        $payload = [
            'zone_id' => $zone->id,
            'code' => $zone->code,
            'event_id' => $zone->event_id,
        ];
        $json = json_encode($payload);
        $secret = env('QR_SECRET', 'qr_secret');
        $signature = hash_hmac('sha256', $json, $secret);

        DB::table('zones')->where('id', $zone->id)->update([
            'qrcode_payload' => $json,
            'updated_at' => now(),
        ]);

        return response()->json([
            'payload' => $payload,
            'signature' => $signature,
        ]);
    }
}
