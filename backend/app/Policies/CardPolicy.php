<?php

namespace App\Policies;

use App\Models\Card;
use App\Models\User;

class CardPolicy
{
    /** Any project member can view cards. */
    public function view(User $user, Card $card): bool
    {
        return $card->list->board->project->members()->where('user_id', $user->id)->exists();
    }

    /** Owners and members (not viewers) can create/update/delete/move cards. */
    public function manage(User $user, Card $card): bool
    {
        return in_array($card->list->board->project->roleFor($user), ['owner', 'member'], true);
    }
}