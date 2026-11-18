<?php

namespace App\Http\Resources;

use App\Support\Days;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Detail campaign. Muat relasi: creator, meetingSlots, roles (dengan skills dan roleCounts).
 */
class CampaignResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $viewer = $request->user('sanctum');
        $isOwner = $this->isOwnedBy($viewer);
        $team = $this->relationLoaded('team') ? $this->team : null;
        $effective = $this->effectiveStatus();

        return [
            'campaign_id' => $this->campaign_id,
            'title' => $this->title,
            'type' => $this->type->value,
            'description' => $this->description,
            'expected_output' => $this->expected_output,
            'registration_deadline' => $this->registration_deadline->toIso8601String(),
            'collaboration_start' => $this->collaboration_start?->format('Y-m-d'),
            'collaboration_end' => $this->collaboration_end?->format('Y-m-d'),
            'mode' => $this->mode->value,
            'location' => $this->location,
            'commitment_hours_per_week' => $this->commitment_hours_per_week,
            'status' => $this->status->value,
            'effective_status' => $effective->value,
            'is_accepting_applications' => $this->isAcceptingApplications(),
            'is_owner' => $isOwner,
            'has_team' => $team !== null,
            'is_team_member' => $team !== null && $viewer !== null && $team->hasMember($viewer->user_id),
            'creator' => [
                'user_id' => $this->creator->user_id,
                'full_name' => $this->creator->full_name,
                'study_program' => $this->creator->study_program,
            ],
            'meeting_slots' => $this->meetingSlots->sortBy(['day_of_week', 'start_time'])->values()->map(fn ($s) => [
                'day_of_week' => $s->day_of_week,
                'day_name' => Days::name($s->day_of_week),
                'start_time' => substr($s->start_time, 0, 5),
                'end_time' => substr($s->end_time, 0, 5),
            ]),
            'roles' => $this->roles->sortBy('role_id')->values()->map(fn ($r) => CampaignRoleResource::make($r, $isOwner)),
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
        ];
    }
}
