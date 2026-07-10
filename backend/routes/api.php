<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BoardController;
use App\Http\Controllers\Api\CardController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\ListController;
use App\Http\Controllers\Api\ProjectController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::apiResource('projects', ProjectController::class);
    Route::post('/projects/{project}/invite', [ProjectController::class, 'inviteMember']);
    Route::delete('/projects/{project}/members/{user}', [ProjectController::class, 'removeMember']);

    // Boards (nested under a project for index/store; flat for show/update/destroy)
    Route::get('/projects/{project}/boards', [BoardController::class, 'index']);
    Route::post('/projects/{project}/boards', [BoardController::class, 'store']);
    Route::get('/boards/{board}', [BoardController::class, 'show']);
    Route::put('/boards/{board}', [BoardController::class, 'update']);
    Route::delete('/boards/{board}', [BoardController::class, 'destroy']);

    // Lists (nested under a board for index/store; flat for update/reorder/destroy)
    Route::get('/boards/{board}/lists', [ListController::class, 'index']);
    Route::post('/boards/{board}/lists', [ListController::class, 'store']);
    Route::put('/lists/{list}', [ListController::class, 'update']);
    Route::put('/lists/{list}/reorder', [ListController::class, 'reorder']);
    Route::delete('/lists/{list}', [ListController::class, 'destroy']);

    // Cards (nested under a list for index/store; flat for show/update/move/destroy)
    Route::get('/lists/{list}/cards', [CardController::class, 'index']);
    Route::post('/lists/{list}/cards', [CardController::class, 'store']);
    Route::get('/cards/{card}', [CardController::class, 'show']);
    Route::put('/cards/{card}', [CardController::class, 'update']);
    Route::put('/cards/{card}/move', [CardController::class, 'move']);
    Route::delete('/cards/{card}', [CardController::class, 'destroy']);
    Route::post('/cards/{card}/assign', [CardController::class, 'assign']);
    Route::post('/cards/{card}/unassign', [CardController::class, 'unassign']);
    Route::post('/cards/{card}/labels', [CardController::class, 'attachLabels']);
    Route::delete('/cards/{card}/labels', [CardController::class, 'detachLabels']);

    // Comments (nested under a card for index/store; flat for update/destroy)
    Route::get('/cards/{card}/comments', [CommentController::class, 'index']);
    Route::post('/cards/{card}/comments', [CommentController::class, 'store']);
    Route::put('/comments/{comment}', [CommentController::class, 'update']);
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);
});