<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\PersonalAccessToken;
use Illuminate\Support\Facades\Schema;

abstract class Controller
{
    protected function currentUser(Request $request): ?User
    {
        $u = $request->attributes->get('user');
        return $u instanceof User ? $u : null;
    }

    protected function resolveUserFromToken(Request $request): ?User
    {
        $authHeader = $request->header('Authorization');
        $token = null;
        if ($authHeader && str_starts_with($authHeader, 'Bearer ')) {
            $token = substr($authHeader, 7);
        }
        if (!$token) {
            $token = $request->header('X-Auth-Token');
        }
        if (!$token) {
            return null;
        }
        if (Schema::hasTable('personal_access_tokens')) {
            $hash = hash('sha256', $token);
            $pat = PersonalAccessToken::where('token_hash', $hash)
                ->where(function ($q) {
                    $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
                })->first();
            if ($pat) {
                $u = User::find($pat->user_id);
                if ($u) return $u;
            }
        }
        $u = User::where('remember_token', $token)->first();
        return $u ?: null;
    }
}
