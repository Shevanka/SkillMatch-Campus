<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Lamaran dari sisi pelamar (tracker "Lamaran saya"). */
class ApplicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $role = $this->role;
        $campaign = $role->campaign;

        return [
            'application_id' => $this->application_id,
            'status' => $this->application_status->value,
            'match_score' => $this->match_score,
            'match_explanation' => $this->match_explanation,
            'cover_letter' => $this->cover_letter,
            'screening_answer' => $this->screening_answer,
            'applied_at' => $this->applied_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
            'role' => [
                'role_id' => $role->role_id,
                'role_name' => $role->role_name,
                'screening_question' => $role->screening_question,
            ],
            'campaign' => [
                'campaign_id' => $campaign->campaign_id,
                'title' => $campaign->title,
                'type' => $campaign->type->value,
                'effective_status' => $campaign->effectiveStatus()->value,
                'registration_deadline' => $campaign->registration_deadline->toIso8601String(),
                'creator' => ['user_id' => $campaign->creator->user_id, 'full_name' => $campaign->creator->full_name],
            ],
        ];
    }
}
