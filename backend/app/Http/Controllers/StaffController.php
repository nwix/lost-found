<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Enums\Role;

class StaffController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || $user->role !== Role::Staff) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $stats = [
            'matches_pending' => DB::table('matches')->where('status', 'pending')->count(),
            'zones_count' => DB::table('zones')->count(),
            'reports_today' => DB::table('reports')->whereDate('created_at', now()->toDateString())->count(),
        ];

        $recentPendingMatches = DB::table('matches')->where('status', 'pending')->orderByDesc('created_at')->limit(20)->get();

        return response()->json([
            'stats' => $stats,
            'recent_pending_matches' => $recentPendingMatches,
        ]);
    }
}
