<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Project\InviteMemberRequest;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    /**
     * List all projects the authenticated user is a member of.
     */
    public function index(Request $request)
    {
        $projects = $request->user()
            ->projects()
            ->withPivot('role')
            ->get();

        return ProjectResource::collection($projects);
    }

    /**
     * Create a new project. The creator automatically becomes its owner.
     */
    public function store(StoreProjectRequest $request)
    {
        $project = Project::create([
            'name' => $request->validated('name'),
            'description' => $request->validated('description'),
            'owner_id' => $request->user()->id,
        ]);

        $project->members()->attach($request->user()->id, ['role' => 'owner']);

        return new ProjectResource($project->load('members', 'boards'));
    }

    /**
     * Show a single project with its members and boards.
     */
    public function show(Request $request, Project $project)
    {
        $this->authorize('view', $project);

        return new ProjectResource($project->load('members', 'boards'));
    }

    /**
     * Update project details (owner only).
     */
    public function update(UpdateProjectRequest $request, Project $project)
    {
        $this->authorize('update', $project);

        $project->update($request->validated());

        return new ProjectResource($project->load('members', 'boards'));
    }

    /**
     * Delete a project (owner only).
     */
    public function destroy(Request $request, Project $project)
    {
        $this->authorize('delete', $project);

        $project->delete();

        return response()->json([
            'message' => 'Project deleted successfully.',
        ]);
    }

    /**
     * Invite a user to the project by email (owner only).
     */
    public function inviteMember(InviteMemberRequest $request, Project $project)
    {
        $this->authorize('manageMembers', $project);

        $user = User::where('email', $request->validated('email'))->firstOrFail();
        $role = $request->validated('role') ?? 'member';

        if ($project->members()->where('user_id', $user->id)->exists()) {
            return response()->json([
                'message' => 'User is already a member of this project.',
            ], 409);
        }

        $project->members()->attach($user->id, ['role' => $role]);

        return new ProjectResource($project->load('members'));
    }

    /**
     * Remove a member from the project (owner only). Owners cannot remove themselves this way.
     */
    public function removeMember(Request $request, Project $project, User $user)
    {
        $this->authorize('manageMembers', $project);

        if ($user->id === $project->owner_id) {
            return response()->json([
                'message' => 'The project owner cannot be removed.',
            ], 422);
        }

        $project->members()->detach($user->id);

        return new ProjectResource($project->load('members'));
    }
}