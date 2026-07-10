<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Comment\StoreCommentRequest;
use App\Http\Requests\Comment\UpdateCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Card;
use App\Models\Comment;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * List all comments on a card, newest first.
     */
    public function index(Request $request, Card $card)
    {
        $this->authorize('view', $card);

        return CommentResource::collection(
            $card->comments()->with('user')->latest()->get()
        );
    }

    /**
     * Post a new comment on a card. Any project member (including viewers) may comment.
     */
    public function store(StoreCommentRequest $request, Card $card)
    {
        $this->authorize('view', $card);

        $comment = $card->comments()->create([
            'user_id' => $request->user()->id,
            'body' => $request->validated('body'),
        ]);

        return new CommentResource($comment->load('user'));
    }

    /**
     * Update a comment. Only the original author or the project owner may edit it.
     */
    public function update(UpdateCommentRequest $request, Comment $comment)
    {
        $this->authorize('manage', $comment);

        $comment->update($request->validated());

        return new CommentResource($comment->load('user'));
    }

    /**
     * Delete a comment. Only the original author or the project owner may delete it.
     */
    public function destroy(Request $request, Comment $comment)
    {
        $this->authorize('manage', $comment);

        $comment->delete();

        return response()->json([
            'message' => 'Comment deleted successfully.',
        ]);
    }
}