<?php

namespace App\Policies;

use App\Models\Comment;
use App\Models\User;

class CommentPolicy
{
    /** Any project member can view comments on a card. */
    public function view(User $user, Comment $comment): bool
    {
        return $comment->card->list->board->project->members()
            ->where('user_id', $user->id)
            ->exists();
    }

    /** Only the comment's author or the project owner can edit/delete it. */
    public function manage(User $user, Comment $comment): bool
    {
        $project = $comment->card->list->board->project;

        return $comment->user_id === $user->id || $project->roleFor($user) === 'owner';
    }
}