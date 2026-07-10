<?php

namespace App\Policies;

use App\Models\Board;
use App\Models\User;

class BoardPolicy
{
    /** Any project member can view boards belonging to that project. */
    public function view(User $user, Board $board): bool
    {
        return $board->project->members()->where('user_id', $user->id)->exists();
    }

    /** Owners and members (not viewers) can create/update/delete boards. */
    public function manage(User $user, Board $board): bool
    {
        return in_array($board->project->roleFor($user), ['owner', 'member'], true);
    }
}