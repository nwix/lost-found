<?php

namespace App\Services;

use GuzzleHttp\Client;

class AiService
{
    private Client $client;
    private string $baseUrl;

    public function __construct()
    {
        $this->baseUrl = rtrim(config('services.ai_service.url', env('AI_SERVICE_URL', 'http://localhost:8001')), '/');
        $this->client = new Client([
            'base_uri' => $this->baseUrl,
            'timeout' => 10,
        ]);
    }

    public function health(): array
    {
        $resp = $this->client->get('/health');
        return json_decode((string) $resp->getBody(), true);
    }

    public function extractFeatures(string $imagePathOrUrl): array
    {
        $payload = ['image_url' => $imagePathOrUrl];
        $resp = $this->client->post('/features/extract', ['json' => $payload]);
        return json_decode((string) $resp->getBody(), true);
    }

    public function matchObjects(array $pivotEmbedding, array $candidates, ?array $pivotMeta = null): array
    {
        $payload = ['pivot_embedding' => $pivotEmbedding, 'candidates' => $candidates];
        if ($pivotMeta !== null) {
            $payload['pivot_meta'] = $pivotMeta;
        }
        $resp = $this->client->post('/match/object', ['json' => $payload]);
        return json_decode((string) $resp->getBody(), true);
    }
}
