<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Board\StoreBoardRequest;
use App\Http\Requests\Board\UpdateBoardRequest;
use App\Http\Resources\BoardResource;
use App\Models\Board;
use App\Models\Project;
use Illuminate\Http\Request;

class BoardController extends Controller
{
    /**
     * List all boards belonging to a project, ordered by position.
     */
    public function index(Request $request, Project $project)
    {
        $this->authorize('view', $project);

        $boards = $project->boards()->orderBy('position')->get();

        return BoardResource::collection($boards);
    }

    /**
     * Create a new board within a project. Owners and members may create boards.
     */
    public function store(StoreBoardRequest $request, Project $project)
    {
        $this->authorize('view', $project);

        if (! in_array($project->roleFor($request->user()), ['owner', 'member'], true)) {
            return response()->json([
                'message' => 'You do not have permission to create boards on this project.',
            ], 403);
        }

        $position = $project->boards()->max('position');
        $position = $position === null ? 0 : $position + 1;

        $board = $project->boards()->create([
            'name' => $request->validated('name'),
            'position' => $position,
        ]);

        return new BoardResource($board);
    }

    /**
     * Show a single board with its lists and cards.
     */
    public function show(Request $request, Board $board)
    {
        $this->authorize('view', $board);

        return new BoardResource($board->load('lists.cards'));
    }

    /**
     * Update a board's name or position.
     */
    public function update(UpdateBoardRequest $request, Board $board)
    {
        $this->authorize('manage', $board);

        $board->update($request->validated());

        return new BoardResource($board);
    }

    /**
     * Delete a board (and, via cascade, its lists/cards).
     */
    public function destroy(Request $request, Board $board)
    {
        $this->authorize('manage', $board);

        $board->delete();

        return response()->json([
            'message' => 'Board deleted successfully.',
        ]);
    }
}