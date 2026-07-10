<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    /** Any authenticated user can list their own projects. */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /** Any member (owner, member, or viewer) can view the project. */
    public function view(User $user, Project $project): bool
    {
        return $project->members()->where('user_id', $user->id)->exists();
    }

    /** Any authenticated user can create a project (they become its owner). */
    public function create(User $user): bool
    {
        return true;
    }

    /** Only the owner can update project details. */
    public function update(User $user, Project $project): bool
    {
        return $project->roleFor($user) === 'owner';
    }

    /** Only the owner can delete the project. */
    public function delete(User $user, Project $project): bool
    {
        return $project->roleFor($user) === 'owner';
    }

    /** Only the owner can invite or remove members. */
    public function manageMembers(User $user, Project $project): bool
    {
        return $project->roleFor($user) === 'owner';
    }
}