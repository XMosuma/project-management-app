<?php

namespace App\Policies;

use App\Models\BoardList;
use App\Models\User;

class BoardListPolicy
{
    /** Any project member can view lists. */
    public function view(User $user, BoardList $list): bool
    {
        return $list->board->project->members()->where('user_id', $user->id)->exists();
    }

    /** Owners and members (not viewers) can create/update/delete/reorder lists. */
    public function manage(User $user, BoardList $list): bool
    {
        return in_array($list->board->project->roleFor($user), ['owner', 'member'], true);
    }
}