<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class MatchingService
{
    public function matchObjectsForReport(int $reportId, AiService $ai, string $pivotType = 'found'): array
    {
        $pivotEmbeddingRow = DB::table('ai_embeddings')->where('report_id', $reportId)->first();
        if (!$pivotEmbeddingRow) {
            return [];
        }

        $pivotReport = DB::table('reports')->where('id', $reportId)->first(['id','zone_id','category','occurred_at','description']);
        $pivotMeta = [
            'zone' => $pivotReport?->zone_id,
            'category' => $pivotReport?->category,
            'heure' => $pivotReport?->occurred_at,
            'description' => $pivotReport?->description,
        ];

        $pivotEmbedding = [
            'model' => $pivotEmbeddingRow->model,
            'dim' => $pivotEmbeddingRow->dim,
            'vector' => $this->unpackVector($pivotEmbeddingRow->vector),
            'l2_norm' => $pivotEmbeddingRow->l2_norm,
        ];

        $candidatesRows = DB::table('reports')
            ->join('ai_embeddings', 'ai_embeddings.report_id', '=', 'reports.id')
            ->where('reports.type', 'object')
            ->where('reports.id', '!=', $reportId)
            ->get(['reports.id as report_id', 'ai_embeddings.vector', 'reports.zone_id', 'reports.category', 'reports.occurred_at', 'reports.description']);

        $candidates = [];
        foreach ($candidatesRows as $row) {
            $candidates[] = [
                'candidate_id' => $row->report_id,
                'embedding' => [
                    'vector' => $this->unpackVector($row->vector),
                ],
                'meta' => [
                    'zone' => $row->zone_id,
                    'category' => $row->category,
                    'occurred_at' => $row->occurred_at,
                    'heure' => $row->occurred_at,
                    'description' => $row->description,
                ],
            ];
        }

        $result = $ai->matchObjects($pivotEmbedding, $candidates, $pivotMeta);
        $topK = $result['topK'] ?? [];

        $inserted = [];
        foreach ($topK as $candidate) {
            $lostId = $pivotType === 'found' ? $candidate['candidate_id'] : $reportId;
            $foundId = $pivotType === 'found' ? $reportId : $candidate['candidate_id'];
            $exists = DB::table('matches')->where([
                ['lost_report_id', '=', $lostId],
                ['found_report_id', '=', $foundId],
            ])->exists();
            if ($exists) continue;

            DB::table('matches')->insert([
                'lost_report_id' => $lostId,
                'found_report_id' => $foundId,
                'score' => $candidate['score'],
                'explanation' => json_encode($candidate['explanation'] ?? null),
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $inserted[] = ['lost_report_id' => $lostId, 'found_report_id' => $foundId, 'score' => $candidate['score']];
        }

        return $inserted;
    }

    private function unpackVector($blob): array
    {
        // Assuming float32 packed; unpack to array of floats
        $len = strlen($blob);
        $floats = [];
        for ($i = 0; $i < $len; $i += 4) {
            $floats[] = unpack('f', substr($blob, $i, 4))[1];
        }
        return $floats;
    }
}
