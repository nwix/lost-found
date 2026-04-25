<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use App\Services\AiService;
use App\Services\MatchingService;
use App\Helpers\Audit;
use Illuminate\Support\Facades\DB;

class ReportsController extends Controller
{
    private function storeImageAndMedia(int $reportId, Request $request): ?array
    {
        if (!$request->hasFile('image')) {
            return null;
        }
        $file = $request->file('image');
        $sha256 = hash_file('sha256', $file->getRealPath());
        $path = $file->store('private/reports', 'local');

        DB::table('media')->insert([
            'report_id' => $reportId,
            'type' => 'image',
            'path' => $path,
            'width' => null,
            'height' => null,
            'sha256' => $sha256,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return ['path' => $path, 'sha256' => $sha256];
    }

    public function storeFoundObject(Request $request, AiService $ai, MatchingService $matcher)
    {
        $user = $this->currentUser($request);
        $data = $request->validate([
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
            'zone_id' => ['nullable', 'integer'],
            'category' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'file', 'image'],
        ]);

        $reportId = DB::table('reports')->insertGetId([
            'type' => 'object',
            'status' => 'pending',
            'user_id' => $user?->id,
            'event_id' => $data['event_id'] ?? null,
            'zone_id' => $data['zone_id'] ?? null,
            'description' => $data['description'] ?? null,
            'category' => $data['category'] ?? null,
            'priority' => false,
            'language' => $user?->locale ?? 'fr',
            'occurred_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Audit::log($user?->id, 'create', 'report', $reportId, ['type' => 'object', 'kind' => 'found']);

        DB::table('found_objects')->insert([
            'report_id' => $reportId,
            'metadata' => json_encode([
                'category' => $data['category'] ?? null,
                'description' => $data['description'] ?? null,
                'zone_id' => $data['zone_id'] ?? null,
                'event_id' => $data['event_id'] ?? null,
            ]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Notifications in-app for admins (non urgent)
        $admins = DB::table('users')->where('role', 'admin')->get();
        foreach ($admins as $admin) {
            DB::table('notifications')->insert([
                'user_id' => $admin->id,
                'report_id' => $reportId,
                'channel' => 'in_app',
                'payload' => json_encode([
                    'type' => 'found_object',
                    'message' => 'Nouvelle déclaration: objet trouvé',
                    'urgent' => false,
                ]),
                'sent_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $media = $this->storeImageAndMedia($reportId, $request);

        if ($media) {
            try {
                $localPath = Storage::path($media['path']);
                $embedding = $ai->extractFeatures($localPath);
                DB::table('ai_embeddings')->insert([
                    'report_id' => $reportId,
                    'model' => $embedding['model'] ?? 'MobileNetV2',
                    'dim' => $embedding['dim'] ?? 1280,
                    'vector' => isset($embedding['vector']) ? pack('f*', ...$embedding['vector']) : null,
                    'l2_norm' => $embedding['l2_norm'] ?? null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $matches = $matcher->matchObjectsForReport($reportId, $ai, 'found');
            } catch (\Throwable $e) {
                // Ignore AI failures; proceed without embeddings
            }
        }

        return response()->json(['id' => $reportId, 'status' => 'pending']);
    }
    
    public function storeFoundObjectAnonymous(Request $request, AiService $ai, MatchingService $matcher)
    {
        $data = $request->validate([
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
            'zone_id' => ['nullable', 'integer'],
            'category' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', 'file', 'image'],
        ]);
        
        $reportId = DB::table('reports')->insertGetId([
            'type' => 'object',
            'status' => 'pending',
            'user_id' => null,
            'event_id' => $data['event_id'] ?? null,
            'zone_id' => $data['zone_id'] ?? null,
            'description' => $data['description'] ?? null,
            'category' => $data['category'] ?? null,
            'priority' => false,
            'language' => 'fr',
            'occurred_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        
        Audit::log(null, 'create', 'report', $reportId, ['type' => 'object', 'kind' => 'found', 'anonymous' => true]);
        
        DB::table('found_objects')->insert([
            'report_id' => $reportId,
            'metadata' => json_encode([
                'category' => $data['category'] ?? null,
                'description' => $data['description'] ?? null,
                'zone_id' => $data['zone_id'] ?? null,
                'event_id' => $data['event_id'] ?? null,
            ]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        
        // Notifications in-app pour admins (non urgent)
        $admins = DB::table('users')->where('role', 'admin')->get();
        foreach ($admins as $admin) {
            DB::table('notifications')->insert([
                'user_id' => $admin->id,
                'report_id' => $reportId,
                'channel' => 'in_app',
                'payload' => json_encode([
                    'type' => 'found_object',
                    'message' => 'Nouvelle déclaration: objet trouvé (anonyme)',
                    'urgent' => false,
                ]),
                'sent_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
        
        $media = $this->storeImageAndMedia($reportId, $request);
        if ($media) {
            try {
                $localPath = Storage::path($media['path']);
                $embedding = $ai->extractFeatures($localPath);
                DB::table('ai_embeddings')->insert([
                    'report_id' => $reportId,
                    'model' => $embedding['model'] ?? 'MobileNetV2',
                    'dim' => $embedding['dim'] ?? 1280,
                    'vector' => isset($embedding['vector']) ? pack('f*', ...$embedding['vector']) : null,
                    'l2_norm' => $embedding['l2_norm'] ?? null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $matches = $matcher->matchObjectsForReport($reportId, $ai, 'found');
            } catch (\Throwable $e) {
                // Ignore AI failures; proceed without embeddings
            }
        }
        
        return response()->json(['id' => $reportId, 'status' => 'pending']);
    }

    public function storeFoundPerson(Request $request)
    {
        $user = $this->currentUser($request);
        $data = $request->validate([
            'person_type' => ['required', 'string'],
            'age_estimate' => ['nullable', 'integer'],
            'clothing' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
            'zone_id' => ['nullable', 'integer'],
            'found_at' => ['nullable', 'date'],
            'image' => ['nullable', 'file', 'image'],
        ]);

        $reportId = DB::table('reports')->insertGetId([
            'type' => 'person',
            'status' => 'pending',
            'user_id' => $user?->id,
            'event_id' => $data['event_id'] ?? null,
            'zone_id' => $data['zone_id'] ?? null,
            'description' => $data['description'] ?? null,
            'category' => 'found',
            'priority' => false,
            'language' => $user?->locale ?? 'fr',
            'occurred_at' => $data['found_at'] ?? now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Audit::log($user?->id, 'create', 'report', $reportId, ['type' => 'person', 'kind' => 'found']);

        DB::table('report_person_details')->insert([
            'report_id' => $reportId,
            'person_type' => $data['person_type'],
            'age_estimate' => $data['age_estimate'] ?? null,
            'clothing' => $data['clothing'] ?? null,
            'notes' => $data['description'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $admins = DB::table('users')->where('role', 'admin')->get();
        foreach ($admins as $admin) {
            DB::table('notifications')->insert([
                'user_id' => $admin->id,
                'report_id' => $reportId,
                'channel' => 'in_app',
                'payload' => json_encode([
                    'type' => 'found_person',
                    'message' => 'Nouvelle déclaration: personne trouvée',
                    'urgent' => true,
                ]),
                'sent_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->storeImageAndMedia($reportId, $request);

        return response()->json(['id' => $reportId, 'status' => 'pending']);
    }

    public function storeLostPerson(Request $request)
    {
        $user = $this->currentUser($request);
        $data = $request->validate([
            'person_type' => ['required', 'string'],
            'age_estimate' => ['nullable', 'integer'],
            'clothing' => ['nullable', 'string'],
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
            'zone_id' => ['nullable', 'integer'],
            'occurred_at' => ['nullable', 'date'],
        ]);

        $priority = strtolower($data['person_type']) === 'enfant';

        $reportId = DB::table('reports')->insertGetId([
            'type' => 'person',
            'status' => 'pending',
            'user_id' => $user?->id,
            'event_id' => $data['event_id'] ?? null,
            'zone_id' => $data['zone_id'] ?? null,
            'description' => $data['clothing'] ?? null,
            'category' => 'lost',
            'priority' => $priority,
            'language' => $user?->locale ?? 'fr',
            'occurred_at' => $data['occurred_at'] ?? now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Audit::log($user?->id, 'create', 'report', $reportId, ['type' => 'person', 'priority' => $priority]);

        DB::table('report_person_details')->insert([
            'report_id' => $reportId,
            'person_type' => $data['person_type'],
            'age_estimate' => $data['age_estimate'] ?? null,
            'clothing' => $data['clothing'] ?? null,
            'notes' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        
        // Notifications in-app pour admins (urgent)
        $admins = DB::table('users')->where('role', 'admin')->get();
        foreach ($admins as $admin) {
            DB::table('notifications')->insert([
                'user_id' => $admin->id,
                'report_id' => $reportId,
                'channel' => 'in_app',
                'payload' => json_encode([
                    'type' => 'lost_person',
                    'message' => 'ALERTE URGENTE: personne perdue',
                    'urgent' => true,
                ]),
                'sent_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return response()->json(['id' => $reportId, 'status' => 'pending', 'priority' => $priority]);
    }

    public function storeLostObject(Request $request, AiService $ai, MatchingService $matcher)
    {
        $user = $this->currentUser($request) ?? $this->resolveUserFromToken($request);
        $data = $request->validate([
            'category' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
            'zone_id' => ['nullable', 'integer'],
            'occurred_at' => ['nullable', 'date'],
            'language' => ['nullable', 'string', 'max:5'],
            'image' => ['nullable', 'file', 'image'],
        ]);

        $reportId = DB::table('reports')->insertGetId([
            'type' => 'object',
            'status' => 'pending',
            'user_id' => $user?->id,
            'event_id' => $data['event_id'] ?? null,
            'zone_id' => $data['zone_id'] ?? null,
            'description' => $data['description'] ?? null,
            'category' => $data['category'] ?? null,
            'priority' => false,
            'language' => $data['language'] ?? 'fr',
            'occurred_at' => $data['occurred_at'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Audit::log($user?->id, 'create', 'report', $reportId, ['type' => 'object', 'kind' => 'lost']);

        DB::table('lost_objects')->insert([
            'report_id' => $reportId,
            'metadata' => json_encode([
                'category' => $data['category'] ?? null,
                'description' => $data['description'] ?? null,
                'zone_id' => $data['zone_id'] ?? null,
                'event_id' => $data['event_id'] ?? null,
                'occurred_at' => $data['occurred_at'] ?? null,
                'language' => $data['language'] ?? 'fr',
            ]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Notifications in-app pour admins (non urgent)
        $admins = DB::table('users')->where('role', 'admin')->get();
        foreach ($admins as $admin) {
            DB::table('notifications')->insert([
                'user_id' => $admin->id,
                'report_id' => $reportId,
                'channel' => 'in_app',
                'payload' => json_encode([
                    'type' => 'lost_object',
                    'message' => 'Nouvelle déclaration: objet perdu',
                    'urgent' => false,
                ]),
                'sent_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $media = $this->storeImageAndMedia($reportId, $request);

        if ($media) {
            try {
                $localPath = Storage::path($media['path']);
                $embedding = $ai->extractFeatures($localPath);
                DB::table('ai_embeddings')->insert([
                    'report_id' => $reportId,
                    'model' => $embedding['model'] ?? 'MobileNetV2',
                    'dim' => $embedding['dim'] ?? 1280,
                    'vector' => isset($embedding['vector']) ? pack('f*', ...$embedding['vector']) : null,
                    'l2_norm' => $embedding['l2_norm'] ?? null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $matches = $matcher->matchObjectsForReport($reportId, $ai, 'lost');
            } catch (\Throwable $e) {
                // Ignore AI failures; proceed without embeddings
            }
        }

        return response()->json(['id' => $reportId, 'status' => 'pending']);
    }

    public function media(Request $request, int $reportId)
    {
        $user = $this->currentUser($request);
        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $row = DB::table('media')->where('report_id', $reportId)->orderByDesc('created_at')->first();
        if (!$row) {
            return response()->json(['message' => 'Not Found'], 404);
        }
        $url = URL::temporarySignedRoute(
            'media.signed',
            now()->addMinutes(15),
            ['id' => $row->id]
        );
        return response()->json([
            'id' => $row->id,
            'type' => $row->type,
            'path' => $row->path,
            'url' => $url,
            'created_at' => $row->created_at,
        ]);
    }

    public function mediaFile(Request $request, int $mediaId)
    {
        $row = DB::table('media')->where('id', $mediaId)->first();
        if (!$row) {
            return response()->json(['message' => 'Not Found'], 404);
        }
        try {
            $path = Storage::path($row->path);
            $mime = @mime_content_type($path) ?: 'application/octet-stream';
            return response()->file($path, ['Content-Type' => $mime]);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'File error'], 500);
        }
    }
}
