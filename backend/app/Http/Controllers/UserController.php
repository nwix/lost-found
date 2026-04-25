<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Enums\Role;

class UserController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || $user->role !== Role::Viewer) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $reports = DB::table('reports')->where('user_id', $user->id)->orderByDesc('created_at')->limit(10)->get();
        $counts = [
            'total_reports' => DB::table('reports')->where('user_id', $user->id)->count(),
            'pending' => DB::table('reports')->where('user_id', $user->id)->where('status', 'pending')->count(),
            'confirmed' => DB::table('reports')->where('user_id', $user->id)->where('status', 'confirmed')->count(),
            'closed' => DB::table('reports')->where('user_id', $user->id)->where('status', 'closed')->count(),
        ];

        return response()->json([
            'counts' => $counts,
            'recent_reports' => $reports,
        ]);
    }
}
