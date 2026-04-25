<?php

namespace App\Helpers;

use Illuminate\Support\Facades\DB;

class Audit
{
    public static function log(?int $actorId, string $action, string $entityType, ?int $entityId, array $metadata = []): void
    {
        DB::table('audit_logs')->insert([
            'actor_id' => $actorId,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'metadata' => json_encode($metadata),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}

