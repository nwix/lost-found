<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Enums\Role;

class EventsController extends Controller
{
    public function index(Request $request)
    {
        // Publicly accessible for listing active events
        $query = DB::table('events');

        if (!$this->isAdminOrStaff($request)) {
            $query->where('active', true);
        }

        $events = $query->orderByDesc('starts_at')->get();
        return response()->json($events);
    }

    public function store(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || $user->role !== Role::Admin) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $data = $request->validate([
            'name' => ['required', 'string'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date'],
            'venue' => ['nullable', 'string'],
            'active' => ['boolean'],
        ]);

        $id = DB::table('events')->insertGetId([
            'name' => $data['name'],
            'starts_at' => $data['starts_at'] ?? null,
            'ends_at' => $data['ends_at'] ?? null,
            'venue' => $data['venue'] ?? null,
            'active' => $data['active'] ?? true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['id' => $id]);
    }

    public function update(Request $request, $id)
    {
        $user = $this->currentUser($request);
        if (!$user || $user->role !== Role::Admin) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $data = $request->validate([
            'name' => ['string'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date'],
            'venue' => ['nullable', 'string'],
            'active' => ['boolean'],
        ]);

        $updateData = array_filter($data, fn($value) => !is_null($value));
        $updateData['updated_at'] = now();

        DB::table('events')->where('id', $id)->update($updateData);

        return response()->json(['message' => 'Event updated']);
    }

    public function destroy(Request $request, $id)
    {
        $user = $this->currentUser($request);
        if (!$user || $user->role !== Role::Admin) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        DB::table('events')->where('id', $id)->delete();
        return response()->json(['message' => 'Event deleted']);
    }

    private function isAdminOrStaff(Request $request)
    {
        $user = $this->currentUser($request);
        return $user && in_array($user->role, [Role::Admin, Role::Staff], true);
    }
}
