<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use App\Enums\Role;

class MatchesController extends Controller
{
    public function validateDecision(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user || !in_array($user->role, [Role::Admin, Role::Staff], true)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $data = $request->validate([
            'match_id' => ['required', 'integer'],
            'decision' => ['required', 'in:accept,reject'],
        ]);

        $status = $data['decision'] === 'accept' ? 'accepted' : 'rejected';
        DB::table('matches')->where('id', $data['match_id'])->update([
            'status' => $status,
            'validated_by' => $user->id,
            'updated_at' => now(),
        ]);

        if ($status === 'accepted') {
            $match = DB::table('matches')->where('id', $data['match_id'])->first();
            if ($match) {
                $lostId = $match->lost_report_id;
                $foundId = $match->found_report_id;

                $lostUser = DB::table('reports')
                    ->leftJoin('users', 'users.id', '=', 'reports.user_id')
                    ->where('reports.id', $lostId)
                    ->select('users.id as user_id', 'users.phone_number')
                    ->first();

                $foundUser = DB::table('reports')
                    ->leftJoin('users', 'users.id', '=', 'reports.user_id')
                    ->where('reports.id', $foundId)
                    ->select('users.id as user_id', 'users.phone_number')
                    ->first();

                $base = rtrim(config('services.whatsapp_service.url', env('WHATSAPP_SERVICE_URL', 'http://localhost:3000')), '/');
                try {
                    $statusResp = Http::timeout(5)->get($base.'/status');
                    $svc = $statusResp->ok() ? $statusResp->json() : null;
                    $connected = $svc && ($svc['connected'] ?? false);
                } catch (\Throwable $e) {
                    $connected = false;
                }

                if ($connected) {
                    $msgLost = 'Bonne nouvelle! Un match a été validé pour votre objet perdu. Référence: #'.($data['match_id']).'. Veuillez contacter le staff pour récupération.';
                    $msgFound = 'Un match a été validé entre votre objet trouvé et une déclaration. Référence: #'.($data['match_id']).'. Merci de coordonner la remise avec le staff.';

                    $numbers = [];
                    if (!empty($lostUser?->phone_number)) { $numbers[] = [ 'uid' => $lostUser->user_id, 'num' => preg_replace('/\D+/', '', $lostUser->phone_number), 'msg' => $msgLost ]; }
                    if (!empty($foundUser?->phone_number)) { $numbers[] = [ 'uid' => $foundUser->user_id, 'num' => preg_replace('/\D+/', '', $foundUser->phone_number), 'msg' => $msgFound ]; }

                    foreach ($numbers as $n) {
                        if (!$n['num']) continue;
                        try {
                            $resp = Http::timeout(10)->post($base.'/send-message', [
                                'number' => $n['num'],
                                'message' => $n['msg'],
                            ]);
                            if ($resp->ok()) {
                                DB::table('notifications')->insert([
                                    'user_id' => $n['uid'],
                                    'report_id' => null,
                                    'channel' => 'whatsapp',
                                    'payload' => json_encode([
                                        'number' => $n['num'],
                                        'message' => $n['msg'],
                                        'urgent' => false,
                                    ]),
                                    'sent_at' => now(),
                                    'created_at' => now(),
                                    'updated_at' => now(),
                                ]);
                            }
                        } catch (\Throwable $e) {
                            // ignore failures; acceptance should not be blocked
                        }
                    }
                }
            }
        }

        return response()->json(['id' => $data['match_id'], 'status' => $status]);
    }
}
