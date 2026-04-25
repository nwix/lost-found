<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use App\Models\User;
use App\Models\PersonalAccessToken;
use App\Helpers\Audit;
use App\Enums\Role;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            usleep(200000);
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $token = Str::random(60);
        $hash = hash('sha256', $token);
        PersonalAccessToken::create([
            'user_id' => $user->id,
            'name' => 'login',
            'token_hash' => $hash,
            'abilities' => ['*'],
            'expires_at' => now()->addDays(30),
        ]);
        // Compatibilité temporaire avec clients existants
        $user->remember_token = $token;
        $user->save();

        Audit::log($user->id, 'login', 'user', $user->id, []);

        $roleEnum = Role::fromMixed($user->role ?? null);
        $redirect = match ($roleEnum) {
            Role::Admin => '/admin',
            default => '/user',
        };

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'expires_at' => now()->addDays(30)->toISOString(),
            'redirect_to' => $redirect,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $roleEnum->value,
                'locale' => $user->locale ?? 'fr',
            ],
        ]);
    }
    
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'phone_number' => ['required', 'regex:/^[+0-9\\s-]{9,20}$/'],
        ]);
        $user = new User();
        $user->name = $data['name'];
        $user->email = $data['email'];
        $user->phone_number = preg_replace('/\\D+/', '', $data['phone_number']);
        $user->password = Hash::make($data['password']);
        $user->role = Role::Viewer->value;
        $user->locale = 'fr';
        $user->save();
        
        $token = Str::random(60);
        $hash = hash('sha256', $token);
        PersonalAccessToken::create([
            'user_id' => $user->id,
            'name' => 'register',
            'token_hash' => $hash,
            'abilities' => ['*'],
            'expires_at' => now()->addDays(30),
        ]);
        $user->remember_token = $token;
        $user->save();
        
        Audit::log($user->id, 'register', 'user', $user->id, []);
        
        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'expires_at' => now()->addDays(30)->toISOString(),
            'redirect_to' => '/user',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone_number' => $user->phone_number,
                'role' => Role::Viewer->value,
                'locale' => $user->locale ?? 'fr',
            ],
        ], 201);
    }
    
    public function logout(Request $request) {
        $authHeader = $request->header('Authorization');
        $token = null;
        if ($authHeader && str_starts_with($authHeader, 'Bearer ')) {
            $token = substr($authHeader, 7);
        }
        if (!$token) {
            $token = $request->header('X-Auth-Token');
        }
        if ($token) {
            $hash = hash('sha256', $token);
            \App\Models\PersonalAccessToken::where('token_hash', $hash)->delete();
            $user = \App\Models\User::where('remember_token', $token)->first();
            if ($user) {
                $user->remember_token = null;
                $user->save();
            }
        }
        return response()->json(['message' => 'Logged out']);
    }
}
