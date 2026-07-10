<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Card\AssignUsersRequest;
use App\Http\Requests\Card\AttachLabelsRequest;
use App\Http\Requests\Card\MoveCardRequest;
use App\Http\Requests\Card\StoreCardRequest;
use App\Http\Requests\Card\UpdateCardRequest;
use App\Http\Resources\CardResource;
use App\Models\BoardList;
use App\Models\Card;
use Illuminate\Http\Request;

class CardController extends Controller
{
    /**
     * List all cards on a list, ordered by position.
     */
    public function index(Request $request, BoardList $list)
    {
        $this->authorize('view', $list);

        $cards = $list->cards()
            ->with(['assignees', 'labels'])
            ->withCount('comments')
            ->orderBy('position')
            ->get();

        return CardResource::collection($cards);
    }

    /**
     * Create a new card on a list.
     */
    public function store(StoreCardRequest $request, BoardList $list)
    {
        $this->authorize('view', $list);

        if (! in_array($list->board->project->roleFor($request->user()), ['owner', 'member'], true)) {
            return response()->json([
                'message' => 'You do not have permission to create cards on this list.',
            ], 403);
        }

        $position = $list->cards()->max('position');
        $position = $position === null ? 0 : $position + 1;

        $card = $list->cards()->create([
            'title' => $request->validated('title'),
            'description' => $request->validated('description'),
            'due_date' => $request->validated('due_date'),
            'position' => $position,
            'created_by' => $request->user()->id,
        ]);

        return new CardResource($card->load(['assignees', 'labels']));
    }

    /**
     * Show a single card with assignees, labels, and comments.
     */
    public function show(Request $request, Card $card)
    {
        $this->authorize('view', $card);

        return new CardResource($card->load(['assignees', 'labels', 'comments.user']));
    }

    /**
     * Update a card's title, description, or due date.
     */
    public function update(UpdateCardRequest $request, Card $card)
    {
        $this->authorize('manage', $card);

        $card->update($request->validated());

        return new CardResource($card->load(['assignees', 'labels']));
    }

    /**
     * Move a card to a new list and/or position, reindexing affected lists.
     */
    public function move(MoveCardRequest $request, Card $card)
    {
        $this->authorize('manage', $card);

        $destination = BoardList::findOrFail($request->validated('list_id'));

        // Must stay within the same project - moving across projects isn't allowed.
        if ($destination->board->project_id !== $card->list->board->project_id) {
            return response()->json([
                'message' => 'Cannot move a card to a list in a different project.',
            ], 422);
        }

        $originList = $card->list;
        $targetPosition = (int) $request->validated('position');

        if ($originList->id !== $destination->id) {
            $card->update(['list_id' => $destination->id]);
            $this->reindexList($originList->fresh(), null);
        }

        $this->reindexList($destination->fresh(), $card, $targetPosition);

        return new CardResource($card->fresh()->load(['assignees', 'labels']));
    }

    /**
     * Delete a card.
     */
    public function destroy(Request $request, Card $card)
    {
        $this->authorize('manage', $card);

        $card->delete();

        return response()->json([
            'message' => 'Card deleted successfully.',
        ]);
    }

    /**
     * Assign one or more users to a card (adds to existing assignees).
     */
    public function assign(AssignUsersRequest $request, Card $card)
    {
        $this->authorize('manage', $card);

        $card->assignees()->syncWithoutDetaching($request->validated('user_ids'));

        return new CardResource($card->load('assignees'));
    }

    /**
     * Unassign one or more users from a card.
     */
    public function unassign(AssignUsersRequest $request, Card $card)
    {
        $this->authorize('manage', $card);

        $card->assignees()->detach($request->validated('user_ids'));

        return new CardResource($card->load('assignees'));
    }

    /**
     * Attach one or more labels to a card.
     */
    public function attachLabels(AttachLabelsRequest $request, Card $card)
    {
        $this->authorize('manage', $card);

        $card->labels()->syncWithoutDetaching($request->validated('label_ids'));

        return new CardResource($card->load('labels'));
    }

    /**
     * Detach one or more labels from a card.
     */
    public function detachLabels(AttachLabelsRequest $request, Card $card)
    {
        $this->authorize('manage', $card);

        $card->labels()->detach($request->validated('label_ids'));

        return new CardResource($card->load('labels'));
    }

    /**
     * Reassign sequential position values (0..n-1) to every card on a list.
     * If $movedCard is provided, it is spliced into $targetPosition first
     * (used when a card is newly placed into this list).
     */
    private function reindexList(BoardList $list, ?Card $movedCard, ?int $targetPosition = null): void
    {
        $ordered = $list->cards()
            ->orderBy('position')
            ->get()
            ->reject(fn (Card $c) => $movedCard && $c->id === $movedCard->id)
            ->values();

        if ($movedCard) {
            $targetPosition = max(0, min($targetPosition ?? $ordered->count(), $ordered->count()));
            $ordered->splice($targetPosition, 0, [$movedCard]);
        }

        foreach ($ordered->values() as $index => $c) {
            if ($c->position !== $index) {
                $c->update(['position' => $index]);
            }
        }
    }
}