<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use App\Enums\Role;

class AdminController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || !in_array($user->role, [Role::Admin, Role::Staff], true)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $daysParam = (int)$request->query('days', 14);
        $daysParam = max(7, min(90, $daysParam));

        $stats = [
            'lost_objects' => DB::table('reports')->where('type', 'object')->whereNull('category')->count(),
            'found_objects' => DB::table('reports')->where('type', 'object')->whereNotNull('category')->count(),
            'lost_persons' => DB::table('reports')->where('type', 'person')->count(),
            'matches_pending' => DB::table('matches')->where('status', 'pending')->count(),
        ];

        $matchesAccepted = DB::table('matches')->where('status', 'accepted')->count();
        $matchesRejected = DB::table('matches')->where('status', 'rejected')->count();
        $matchesTotal = DB::table('matches')->count();
        $acceptanceRate = ($matchesAccepted + $matchesRejected) > 0 ? round(($matchesAccepted / ($matchesAccepted + $matchesRejected)) * 100) : null;
        $avgMatchScore = DB::table('matches')->avg('score');
        $avgMatchScorePct = $avgMatchScore !== null ? round(max(0, min(1, floatval($avgMatchScore))) * 100) : null;
        $avgValidationDelayHours = DB::table('matches')
            ->whereIn('status', ['accepted', 'rejected'])
            ->selectRaw('AVG(TIMESTAMPDIFF(SECOND, created_at, updated_at))/3600 as avg_hours')
            ->value('avg_hours');
        $avgValidationDelayHours = $avgValidationDelayHours !== null ? round(floatval($avgValidationDelayHours), 1) : null;

        $currentStart = now()->subDays(7);
        $previousStart = now()->subDays(14);
        $lostCurrent = DB::table('reports')->where('type','object')->whereNull('category')->where('created_at','>=',$currentStart)->count();
        $lostPrev = DB::table('reports')->where('type','object')->whereNull('category')->whereBetween('created_at',[$previousStart,$currentStart])->count();
        $lostTrend = $lostPrev > 0 ? round((($lostCurrent - $lostPrev)/$lostPrev)*100) : ($lostCurrent > 0 ? 100 : 0);
        $foundCurrent = DB::table('reports')->where('type','object')->whereNotNull('category')->where('created_at','>=',$currentStart)->count();
        $foundPrev = DB::table('reports')->where('type','object')->whereNotNull('category')->whereBetween('created_at',[$previousStart,$currentStart])->count();
        $foundTrend = $foundPrev > 0 ? round((($foundCurrent - $foundPrev)/$foundPrev)*100) : ($foundCurrent > 0 ? 100 : 0);
        $personsCurrent = DB::table('reports')->where('type','person')->where('created_at','>=',$currentStart)->count();
        $personsPrev = DB::table('reports')->where('type','person')->whereBetween('created_at',[$previousStart,$currentStart])->count();
        $personsTrend = $personsPrev > 0 ? round((($personsCurrent - $personsPrev)/$personsPrev)*100) : ($personsCurrent > 0 ? 100 : 0);

        $objectsByCategory = DB::table('reports')
            ->where('type', 'object')
            ->selectRaw('COALESCE(category, "non_classé") as category, COUNT(*) as count')
            ->groupBy('category')
            ->orderByDesc('count')
            ->limit(10)
            ->get();

        $zones = DB::table('zones')->select('id', 'name')->get()->keyBy('id');
        $reportsByZone = DB::table('reports')
            ->selectRaw('zone_id, COUNT(*) as count')
            ->groupBy('zone_id')
            ->orderByDesc('count')
            ->limit(10)
            ->get()
            ->map(function ($r) use ($zones) {
                return [
                    'zone_id' => $r->zone_id,
                    'zone_name' => $r->zone_id ? ($zones[$r->zone_id]->name ?? 'Inconnue') : 'Non spécifiée',
                    'count' => $r->count,
                ];
            });

        $days = [];
        for ($i = $daysParam-1; $i >= 0; $i--) {
            $d = now()->subDays($i)->format('Y-m-d');
            $days[] = $d;
        }
        $dailyReportsRaw = DB::table('reports')
            ->selectRaw('DATE(created_at) as d, COUNT(*) as c')
            ->where('created_at', '>=', now()->subDays($daysParam))
            ->groupBy('d')
            ->pluck('c', 'd')
            ->all();
        $dailyReports = array_map(function ($d) use ($dailyReportsRaw) {
            return ['date' => $d, 'count' => intval($dailyReportsRaw[$d] ?? 0)];
        }, $days);

        $whatsappSent = DB::table('notifications')->where('channel', 'whatsapp')->count();

        $recentReports = DB::table('reports')->orderByDesc('created_at')->limit(20)->get();
        $recentMatches = DB::table('matches')->orderByDesc('created_at')->limit(20)->get();

        return response()->json([
            'stats' => $stats,
            'recent_reports' => $recentReports,
            'recent_matches' => $recentMatches,
            'analytics' => [
                'matches' => [
                    'accepted' => $matchesAccepted,
                    'rejected' => $matchesRejected,
                    'total' => $matchesTotal,
                    'acceptance_rate' => $acceptanceRate,
                    'avg_score_pct' => $avgMatchScorePct,
                    'avg_validation_delay_hours' => $avgValidationDelayHours,
                ],
                'objects_by_category' => $objectsByCategory,
                'reports_by_zone' => $reportsByZone,
                'daily_reports' => $dailyReports,
                'whatsapp_sent' => $whatsappSent,
                'trends' => [
                    'lost_objects' => $lostTrend,
                    'found_objects' => $foundTrend,
                    'lost_persons' => $personsTrend,
                ],
            ],
        ]);
    }

    public function eventReports(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || !in_array($user->role, [Role::Admin, Role::Staff], true)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $data = $request->validate([
            'event_id' => ['required', 'integer', 'exists:events,id'],
        ]);
        $eventId = (int)$data['event_id'];

        $zones = DB::table('zones')->select('id', 'name')->get()->keyBy('id');

        $lost = DB::table('reports')
            ->join('lost_objects', 'lost_objects.report_id', '=', 'reports.id')
            ->leftJoin('users', 'users.id', '=', 'reports.user_id')
            ->where('reports.type', 'object')
            ->where('reports.event_id', $eventId)
            ->orderByDesc('reports.created_at')
            ->select('reports.*', 'lost_objects.metadata', 'users.phone_number as contact_phone')
            ->get()
            ->map(function ($r) use ($zones) {
                $meta = json_decode($r->metadata ?? '{}', true);
                return [
                    'id' => $r->id,
                    'category' => $meta['category'] ?? $r->category,
                    'description' => $meta['description'] ?? $r->description,
                    'zone_id' => $r->zone_id,
                    'zone_name' => $r->zone_id ? ($zones[$r->zone_id]->name ?? null) : null,
                    'occurred_at' => $r->occurred_at,
                    'status' => $r->status,
                    'created_at' => $r->created_at,
                    'contact_phone' => $r->contact_phone,
                ];
            });

        $found = DB::table('reports')
            ->join('found_objects', 'found_objects.report_id', '=', 'reports.id')
            ->leftJoin('users', 'users.id', '=', 'reports.user_id')
            ->where('reports.type', 'object')
            ->where('reports.event_id', $eventId)
            ->orderByDesc('reports.created_at')
            ->select('reports.*', 'found_objects.metadata', 'users.phone_number as contact_phone')
            ->get()
            ->map(function ($r) use ($zones) {
                $meta = json_decode($r->metadata ?? '{}', true);
                return [
                    'id' => $r->id,
                    'category' => $meta['category'] ?? $r->category,
                    'description' => $meta['description'] ?? $r->description,
                    'zone_id' => $r->zone_id,
                    'zone_name' => $r->zone_id ? ($zones[$r->zone_id]->name ?? null) : null,
                    'occurred_at' => $r->occurred_at,
                    'status' => $r->status,
                    'created_at' => $r->created_at,
                    'contact_phone' => $r->contact_phone,
                ];
            });

        $persons = DB::table('reports')
            ->leftJoin('report_person_details', 'report_person_details.report_id', '=', 'reports.id')
            ->leftJoin('users', 'users.id', '=', 'reports.user_id')
            ->where('reports.type', 'person')
            ->where('reports.event_id', $eventId)
            ->orderByDesc('reports.created_at')
            ->select('reports.*', 'report_person_details.person_type', 'report_person_details.clothing', 'users.phone_number as contact_phone')
            ->get()
            ->map(function ($r) use ($zones) {
                return [
                    'id' => $r->id,
                    'person_type' => $r->person_type,
                    'clothing' => $r->clothing,
                    'zone_id' => $r->zone_id,
                    'zone_name' => $r->zone_id ? ($zones[$r->zone_id]->name ?? null) : null,
                    'occurred_at' => $r->occurred_at,
                    'status' => $r->status,
                    'created_at' => $r->created_at,
                    'contact_phone' => $r->contact_phone,
                ];
            });

        return response()->json([
            'lost_objects' => $lost,
            'found_objects' => $found,
            'lost_persons' => $persons,
        ]);
    }

    public function notifications(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || $user->role !== Role::Admin) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $urgentOnly = (bool)$request->query('urgent', false);
        $since = $request->query('since');
        $query = DB::table('notifications')->where('user_id', $user->id)->orderByDesc('created_at');
        if ($since) {
            $query->where('created_at', '>', $since);
        }
        $rows = $query->limit(20)->get();
        $list = $rows->map(function ($n) use ($urgentOnly) {
            $payload = json_decode($n->payload ?? '{}', true);
            $item = [
                'id' => $n->id,
                'report_id' => $n->report_id,
                'channel' => $n->channel,
                'message' => $payload['message'] ?? null,
                'type' => $payload['type'] ?? null,
                'urgent' => (bool)($payload['urgent'] ?? false),
                'created_at' => $n->created_at,
            ];
            return $item;
        });
        if ($urgentOnly) {
            $list = $list->filter(fn($i) => $i['urgent']);
        }
        return response()->json(array_values($list->all()));
    }

    public function sendWhatsApp(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || $user->role !== Role::Admin) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $data = $request->validate([
            'number' => ['required', 'regex:/^[0-9]{9,15}$/'],
            'message' => ['required', 'string', 'max:500'],
        ]);
        $number = preg_replace('/\\D+/', '', $data['number']);
        $base = rtrim(config('services.whatsapp_service.url', env('WHATSAPP_SERVICE_URL', 'http://localhost:3000')), '/');
        try {
            $status = Http::timeout(5)->get($base.'/status')->json();
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Service WhatsApp indisponible'], 503);
        }
        if (!$status['connected']) {
            return response()->json([
                'message' => 'Connexion WhatsApp requise',
                'qr_code' => $status['qrCode'] ?? null,
            ], 503);
        }
        $resp = Http::timeout(10)->post($base.'/send-message', [
            'number' => $number,
            'message' => $data['message'],
        ]);
        if (!$resp->ok()) {
            return response()->json(['message' => 'Échec envoi WhatsApp'], 502);
        }
        DB::table('notifications')->insert([
            'user_id' => $user->id,
            'report_id' => null,
            'channel' => 'whatsapp',
            'payload' => json_encode([
                'number' => $number,
                'message' => $data['message'],
                'urgent' => false,
            ]),
            'sent_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return response()->json(['success' => true]);
    }
}
