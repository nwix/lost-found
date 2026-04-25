<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Admin
        User::firstOrCreate(
            ['email' => 'admin@hackathon.com'],
            [
                'name' => 'Admin User',
                'password' => bcrypt('password123'),
                'role' => 'admin',
                'locale' => 'fr',
            ]
        );

        // Staff
        User::firstOrCreate(
            ['email' => 'staff@hackathon.com'],
            [
                'name' => 'Staff Member',
                'password' => bcrypt('password123'),
                'role' => 'staff',
                'locale' => 'fr',
            ]
        );

        // Petit jeu de données: un événement et quelques zones
        $event = DB::table('events')->where('name', 'Match Maroc vs Espagne')->first();
        if (!$event) {
            $eventId = DB::table('events')->insertGetId([
                'name' => 'Match Maroc vs Espagne',
                'starts_at' => now()->addDay(),
                'ends_at' => now()->addDays(2),
                'venue' => 'Grand Stade de Tanger',
                'active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $eventId = $event->id;
        }

        // Zones liées à l'événement
        $zones = [
            ['name' => 'Bloc A', 'code' => 'BLOC_A', 'description' => 'Tribune latérale', 'event_id' => $eventId],
            ['name' => 'Bloc B', 'code' => 'BLOC_B', 'description' => 'Tribune centrale', 'event_id' => $eventId],
        ];
        foreach ($zones as $z) {
            $exists = DB::table('zones')->where('code', $z['code'])->first();
            if (!$exists) {
                DB::table('zones')->insert(array_merge($z, [
                    'created_at' => now(),
                    'updated_at' => now(),
                ]));
            }
        }

        // Zone générale (non liée à un événement)
        $generalZone = DB::table('zones')->where('code', 'ENTREE_NORD')->first();
        if (!$generalZone) {
            DB::table('zones')->insert([
                'name' => 'Entrée Nord',
                'code' => 'ENTREE_NORD',
                'description' => 'Zone d’entrée principale',
                'event_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->call(StatisticsSeeder::class);
    }
}
