<?php

namespace App\Policies;

use App\Models\Room;
use App\Models\User;

class RoomPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role === 'owner';
    }

    public function view(User $user, Room $room): bool
    {
        return $user->role === 'owner';
    }

    public function create(User $user): bool
    {
        return $user->role === 'owner';
    }

    public function update(User $user, Room $room): bool
    {
        return $user->role === 'owner';
    }

    public function delete(User $user, Room $room): bool
    {
        return $user->role === 'owner';
    }

    public function restore(User $user, Room $room): bool
    {
        return $user->role === 'owner';
    }

    public function forceDelete(User $user, Room $room): bool
    {
        return $user->role === 'owner';
    }
}