<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StatisticsSeeder extends Seeder
{
    public function run(): void
    {
        $categories = ['Smartphone', 'Portefeuille', 'Clés', 'Sac', 'Vêtement', 'Documents', 'Autre'];
        $zones = DB::table('zones')->pluck('id')->toArray();
        $events = DB::table('events')->pluck('id')->toArray();
        $users = DB::table('users')->pluck('id')->toArray();

        // 1. Create Lost Objects
        $lostObjectIds = [];
        for ($i = 0; $i < 20; $i++) {
            $cat = $categories[array_rand($categories)];
            $reportId = DB::table('reports')->insertGetId([
                'type' => 'object',
                'status' => 'pending',
                'user_id' => $users ? $users[array_rand($users)] : null,
                'event_id' => $events ? $events[array_rand($events)] : null,
                'zone_id' => $zones ? $zones[array_rand($zones)] : null,
                'description' => "Perdu $cat " . Str::random(5),
                'category' => $cat,
                'priority' => false,
                'language' => 'fr',
                'occurred_at' => now()->subDays(rand(0, 30)),
                'created_at' => now()->subDays(rand(0, 30)),
                'updated_at' => now(),
            ]);

            DB::table('lost_objects')->insert([
                'report_id' => $reportId,
                'metadata' => json_encode(['category' => $cat]),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $lostObjectIds[] = $reportId;
        }

        // 2. Create Found Objects
        $foundObjectIds = [];
        for ($i = 0; $i < 20; $i++) {
            $cat = $categories[array_rand($categories)];
            $reportId = DB::table('reports')->insertGetId([
                'type' => 'object',
                'status' => 'pending',
                'user_id' => $users ? $users[array_rand($users)] : null,
                'event_id' => $events ? $events[array_rand($events)] : null,
                'zone_id' => $zones ? $zones[array_rand($zones)] : null,
                'description' => "Trouvé $cat " . Str::random(5),
                'category' => $cat,
                'priority' => false,
                'language' => 'fr',
                'occurred_at' => now()->subDays(rand(0, 30)),
                'created_at' => now()->subDays(rand(0, 30)),
                'updated_at' => now(),
            ]);

            DB::table('found_objects')->insert([
                'report_id' => $reportId,
                'metadata' => json_encode(['category' => $cat]),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $foundObjectIds[] = $reportId;
        }

        // 3. Create Lost Persons
        $lostPersonIds = [];
        for ($i = 0; $i < 10; $i++) {
            $reportId = DB::table('reports')->insertGetId([
                'type' => 'person',
                'status' => 'pending',
                'user_id' => $users ? $users[array_rand($users)] : null,
                'event_id' => $events ? $events[array_rand($events)] : null,
                'zone_id' => $zones ? $zones[array_rand($zones)] : null,
                'description' => "Personne perdue " . Str::random(5),
                'category' => 'lost',
                'priority' => true,
                'language' => 'fr',
                'occurred_at' => now()->subDays(rand(0, 30)),
                'created_at' => now()->subDays(rand(0, 30)),
                'updated_at' => now(),
            ]);

            DB::table('report_person_details')->insert([
                'report_id' => $reportId,
                'person_type' => 'enfant',
                'age_estimate' => rand(5, 12),
                'clothing' => 'T-shirt rouge',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $lostPersonIds[] = $reportId;
        }

        // 4. Create Found Persons
        $foundPersonIds = [];
        for ($i = 0; $i < 10; $i++) {
            $reportId = DB::table('reports')->insertGetId([
                'type' => 'person',
                'status' => 'pending',
                'user_id' => $users ? $users[array_rand($users)] : null,
                'event_id' => $events ? $events[array_rand($events)] : null,
                'zone_id' => $zones ? $zones[array_rand($zones)] : null,
                'description' => "Personne trouvée " . Str::random(5),
                'category' => 'found',
                'priority' => false,
                'language' => 'fr',
                'occurred_at' => now()->subDays(rand(0, 30)),
                'created_at' => now()->subDays(rand(0, 30)),
                'updated_at' => now(),
            ]);

            DB::table('report_person_details')->insert([
                'report_id' => $reportId,
                'person_type' => 'enfant',
                'age_estimate' => rand(5, 12),
                'clothing' => 'T-shirt bleu',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $foundPersonIds[] = $reportId;
        }

        // 5. Create Matches (Object matches)
        // Pair some lost objects with found objects randomly
        $count = min(count($lostObjectIds), count($foundObjectIds));
        for ($i = 0; $i < min(5, $count); $i++) {
            DB::table('matches')->insert([
                'lost_report_id' => $lostObjectIds[$i],
                'found_report_id' => $foundObjectIds[$i],
                'score' => rand(80, 100) / 100,
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            
            // Update status of reports to 'match'
            DB::table('reports')->where('id', $lostObjectIds[$i])->update(['status' => 'match']);
            DB::table('reports')->where('id', $foundObjectIds[$i])->update(['status' => 'match']);
        }
    }
}
