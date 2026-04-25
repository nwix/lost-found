<?php

namespace App\Enums;

enum Role: string
{
    case Viewer = 'viewer';
    case Staff = 'staff';
    case Admin = 'admin';

    public static function fromMixed(string|Role|null $value): self
    {
        if ($value instanceof self) {
            return $value;
        }
        return match (strtolower((string)$value)) {
            'admin' => self::Admin,
            'staff' => self::Staff,
            default => self::Viewer,
        };
    }
}
