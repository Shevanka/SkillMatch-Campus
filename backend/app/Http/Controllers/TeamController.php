<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\Team;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Workspace tim (PRD 6.2). Tautan privat hanya untuk anggota tim (PRD 12 Authorization). */
class TeamController extends Controller
{
    /** GET /campaigns/{campaign}/team */
    public function show(Request $request, Campaign $campaign): JsonResponse
    {
        $team = $campaign->team;
        abort_if($team === null, 404, 'Tim belum terbentuk. Tim dibuat saat pelamar pertama diterima.');
        abort_unless($team->hasMember($request->user()->user_id), 403, 'Workspace hanya dapat dilihat anggota tim.');

        return response()->json($this->payload($team, $request->user()->user_id));
    }

    /** PATCH /teams/{team}/workspace: hanya creator. */
    public function updateWorkspace(Request $request, Team $team): JsonResponse
    {
        $team->loadMissing('campaign');
        abort_unless($team->campaign->isOwnedBy($request->user()), 403, 'Hanya creator yang dapat mengubah workspace tim.');

        $url = ['nullable', 'string', 'max:500', 'url:http,https'];
        $data = $request->validate([
            'team_name' => ['sometimes', 'required', 'string', 'max:150'],
            'communication_url' => $url,
            'repository_url' => $url,
            'task_board_url' => $url,
            'first_meeting_at' => ['nullable', 'date'],
        ]);

        $team->update($data);

        return response()->json($this->payload($team->fresh(), $request->user()->user_id));
    }

    private function payload(Team $team, int $viewerId): array
    {
        $team->load(['campaign', 'members.user', 'members.role']);
        $creatorId = $team->campaign->creator_id;

        return [
            'team_id' => $team->team_id,
            'team_name' => $team->team_name,
            'campaign' => [
                'campaign_id' => $team->campaign->campaign_id,
                'title' => $team->campaign->title,
                'effective_status' => $team->campaign->effectiveStatus()->value,
            ],
            'communication_url' => $team->communication_url,
            'repository_url' => $team->repository_url,
            'task_board_url' => $team->task_board_url,
            'first_meeting_at' => $team->first_meeting_at?->toIso8601String(),
            'can_edit' => $viewerId === $creatorId,
            'members' => $team->members
                ->sortBy(fn ($m) => [$m->user_id === $creatorId ? 0 : 1, $m->joined_at])
                ->values()
                ->map(fn ($m) => [
                    'user_id' => $m->user_id,
                    'full_name' => $m->user->full_name,
                    'study_program' => $m->user->study_program,
                    'role_name' => $m->role?->role_name,
                    'is_creator' => $m->user_id === $creatorId,
                    'joined_at' => $m->joined_at->toIso8601String(),
                ]),
            'created_at' => $team->created_at->toIso8601String(),
        ];
    }
}
