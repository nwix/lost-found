<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\User;
use App\Models\PersonalAccessToken;
use Illuminate\Support\Facades\Schema;
use App\Enums\Role;

class AuthToken
{
    public function handle(Request $request, Closure $next, ...$roles): Response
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
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $user = null;
        if (Schema::hasTable('personal_access_tokens')) {
            $hash = hash('sha256', $token);
            $pat = PersonalAccessToken::where('token_hash', $hash)
                ->where(function ($q) {
                    $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
                })->first();
            if ($pat) {
                $user = User::find($pat->user_id);
            }
        }
        if (!$user) {
            $user = User::where('remember_token', $token)->first();
        }
        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        if (!empty($roles)) {
            $allowed = array_map(function ($r) {
                return Role::fromMixed($r);
            }, $roles);
            $role = Role::fromMixed($user->role ?? null);
            if (!in_array($role, $allowed, true)) {
                return response()->json(['message' => 'Forbidden'], 403);
            }
        }

        $request->attributes->set('user', $user);
        return $next($request);
    }
}
