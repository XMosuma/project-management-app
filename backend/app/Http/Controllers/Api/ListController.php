<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\BoardList\ReorderListRequest;
use App\Http\Requests\BoardList\StoreListRequest;
use App\Http\Requests\BoardList\UpdateListRequest;
use App\Http\Resources\BoardListResource;
use App\Models\Board;
use App\Models\BoardList;
use Illuminate\Http\Request;

class ListController extends Controller
{
    /**
     * List all lists (columns) on a board, ordered by position.
     */
    public function index(Request $request, Board $board)
    {
        $this->authorize('view', $board);

        return BoardListResource::collection($board->lists()->orderBy('position')->get());
    }

    /**
     * Create a new list on a board. Owners and members may create lists.
     */
    public function store(StoreListRequest $request, Board $board)
    {
        $this->authorize('view', $board);

        if (! in_array($board->project->roleFor($request->user()), ['owner', 'member'], true)) {
            return response()->json([
                'message' => 'You do not have permission to create lists on this board.',
            ], 403);
        }

        $position = $board->lists()->max('position');
        $position = $position === null ? 0 : $position + 1;

        $list = $board->lists()->create([
            'name' => $request->validated('name'),
            'position' => $position,
        ]);

        return new BoardListResource($list);
    }

    /**
     * Rename a list.
     */
    public function update(UpdateListRequest $request, BoardList $list)
    {
        $this->authorize('manage', $list);

        $list->update($request->validated());

        return new BoardListResource($list);
    }

    /**
     * Move a list to a new position within its board, reindexing siblings.
     */
    public function reorder(ReorderListRequest $request, BoardList $list)
    {
        $this->authorize('manage', $list);

        $this->reindex($list->board, $list, (int) $request->validated('position'));

        return new BoardListResource($list->fresh());
    }

    /**
     * Delete a list (and, via cascade, its cards).
     */
    public function destroy(Request $request, BoardList $list)
    {
        $this->authorize('manage', $list);

        $list->delete();

        return response()->json([
            'message' => 'List deleted successfully.',
        ]);
    }

    /**
     * Reassign sequential position values (0..n-1) to every list on a board,
     * placing $movedList at $targetPosition (clamped to valid bounds).
     */
    private function reindex(Board $board, BoardList $movedList, int $targetPosition): void
    {
        $ordered = $board->lists()
            ->orderBy('position')
            ->get()
            ->reject(fn (BoardList $l) => $l->id === $movedList->id)
            ->values();

        $targetPosition = max(0, min($targetPosition, $ordered->count()));
        $ordered->splice($targetPosition, 0, [$movedList]);

        foreach ($ordered->values() as $index => $l) {
            if ($l->position !== $index) {
                $l->update(['position' => $index]);
            }
        }
    }
}