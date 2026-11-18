<?php

use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CampaignController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\SkillController;
use App\Http\Controllers\TeamController;
use Illuminate\Support\Facades\Route;

// Authentication
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::get('/skills', [SkillController::class, 'index']);

// Discovery publik (pengguna login dikenali lewat token bila ada)
Route::get('/campaigns', [CampaignController::class, 'index']);
Route::get('/campaigns/{campaign}', [CampaignController::class, 'show'])->whereNumber('campaign');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Profile
    Route::get('/users/{user}', [ProfileController::class, 'show'])->whereNumber('user');
    Route::patch('/me/profile', [ProfileController::class, 'update']);
    Route::post('/me/skills', [ProfileController::class, 'upsertSkill']);
    Route::delete('/me/skills/{skillId}', [ProfileController::class, 'removeSkill'])->whereNumber('skillId');
    Route::post('/me/portfolios', [ProfileController::class, 'storePortfolio']);
    Route::patch('/me/portfolios/{portfolio}', [ProfileController::class, 'updatePortfolio'])->whereNumber('portfolio');
    Route::delete('/me/portfolios/{portfolio}', [ProfileController::class, 'destroyPortfolio'])->whereNumber('portfolio');
    Route::patch('/me/availability', [ProfileController::class, 'replaceAvailability']);

    // Campaign
    Route::get('/me/campaigns', [CampaignController::class, 'mine']);
    Route::post('/campaigns', [CampaignController::class, 'store']);
    Route::patch('/campaigns/{campaign}', [CampaignController::class, 'update'])->whereNumber('campaign');
    Route::post('/campaigns/{campaign}/publish', [CampaignController::class, 'publish'])->whereNumber('campaign');
    Route::patch('/campaigns/{campaign}/status', [CampaignController::class, 'updateStatus'])->whereNumber('campaign');
    Route::post('/campaigns/{campaign}/roles', [CampaignController::class, 'storeRole'])->whereNumber('campaign');

    // Matching & application (PRD 7, 12)
    Route::get('/campaigns/{campaign}/match', [ApplicationController::class, 'preview'])->whereNumber('campaign');
    Route::get('/me/recommendations', [ApplicationController::class, 'recommendations']);
    Route::get('/me/applications', [ApplicationController::class, 'mine']);
    Route::post('/roles/{role}/applications', [ApplicationController::class, 'store'])->whereNumber('role')->middleware('throttle:apply');
    Route::patch('/applications/{application}/withdraw', [ApplicationController::class, 'withdraw'])->whereNumber('application');

    // Creator review & tim (PRD 6.2, 11.7, 12)
    Route::get('/campaigns/{campaign}/applications', [ReviewController::class, 'index'])->whereNumber('campaign');
    Route::patch('/applications/{application}/review', [ReviewController::class, 'review'])->whereNumber('application');
    Route::patch('/applications/{application}/accept', [ReviewController::class, 'accept'])->whereNumber('application');
    Route::patch('/applications/{application}/reject', [ReviewController::class, 'reject'])->whereNumber('application');
    Route::get('/campaigns/{campaign}/team', [TeamController::class, 'show'])->whereNumber('campaign');
    Route::patch('/teams/{team}/workspace', [TeamController::class, 'updateWorkspace'])->whereNumber('team');

    // Notifikasi (PRD 9 no. 12)
    Route::get('/me/notifications', [NotificationController::class, 'index']);
    Route::post('/me/notifications/read-all', [NotificationController::class, 'markAllRead']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markRead'])->whereNumber('notification');
});
