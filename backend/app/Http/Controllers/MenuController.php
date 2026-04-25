<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Enums\Role;

class MenuController extends Controller
{
    public function items(Request $request)
    {
        $user = $this->currentUser($request);
        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $role = Role::fromMixed($user->role ?? null);
        $logout = [
            ['label' => 'Se déconnecter', 'action' => 'logout'],
        ];
        
        $userActions = [
            ['label' => 'Mes déclarations', 'path' => '/user/my'],
            [
                'label' => 'Déclarer objet',
                'children' => [
                    ['label' => 'Perdu', 'path' => '/lost'],
                    ['label' => 'Trouvé', 'path' => '/found'],
                ]
            ],
            [
                'label' => 'Déclarer personne',
                'children' => [
                    ['label' => 'Perdue', 'path' => '/lost-person'],
                    ['label' => 'Trouvée', 'path' => '/found-person'],
                ]
            ],
            ['label' => 'Bracelets & Étiquettes', 'path' => '/bracelets'],
        ];

        $items = match ($role) {
            Role::Admin => array_merge([
                ['label' => 'Dashboard Admin', 'path' => '/admin'],
                ['label' => 'Gérer les zones', 'path' => '/admin/zones'],
                ['label' => 'Valider les correspondances', 'path' => '/admin/matches'],
            ], $logout),
            Role::Staff => array_merge([
                ['label' => 'Dashboard Staff', 'path' => '/staff'],
            ], $userActions, $logout),
            default => array_merge([
                ['label' => 'Accueil', 'path' => '/user'],
            ], $userActions, $logout),
        };
        return response()->json([
            'role' => $role->value,
            'items' => $items,
        ]);
    }
}
