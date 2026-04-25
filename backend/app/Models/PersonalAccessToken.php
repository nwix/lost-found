<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PersonalAccessToken extends Model
{
    protected $table = 'personal_access_tokens';
    protected $fillable = [
        'user_id', 'name', 'token_hash', 'abilities', 'expires_at',
    ];
    protected $casts = [
        'abilities' => 'array',
        'expires_at' => 'datetime',
    ];
}
