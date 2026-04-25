<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DeclarationsController extends Controller
{
    public function index(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $reports = DB::table('reports')->where('user_id', $user->id)->orderByDesc('created_at')->get();
        $reportIds = $reports->pluck('id')->all();

        $matches = DB::table('matches')
            ->whereIn('lost_report_id', $reportIds)
            ->orWhereIn('found_report_id', $reportIds)
            ->get()
            ->groupBy(function ($m) {
                return $m->lost_report_id ?: $m->found_report_id;
            });

        $data = $reports->map(function ($r) use ($matches) {
            $ms = $matches->get($r->id, collect([]));
            $top = $ms->sortByDesc('score')->first();
            return [
                'id' => $r->id,
                'type' => $r->type,
                'status' => $r->status,
                'priority' => (bool)$r->priority,
                'zone_id' => $r->zone_id,
                'category' => $r->category,
                'description' => $r->description,
                'occurred_at' => $r->occurred_at,
                'top_match_score' => $top->score ?? null,
                'top_match_status' => $top->status ?? null,
            ];
        });

        return response()->json($data);
    }
}
