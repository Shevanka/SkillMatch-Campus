<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Kartu campaign untuk discovery dan "Campaign saya". */
class CampaignSummaryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isOwner = $this->isOwnedBy($request->user('sanctum'));
        $roles = $this->roles->sortBy('role_id')->values();
        $remaining = $roles->sum(fn ($r) => max(0, $r->slots_needed - (int) $r->accepted_count));

        $skills = $roles->flatMap(fn ($r) => $r->skills->map(fn ($s) => ['name' => $s->skill_name, 'required' => $s->pivot->is_required]))
            ->sortByDesc('required')
            ->unique('name')
            ->values();

        return [
            'campaign_id' => $this->campaign_id,
            'title' => $this->title,
            'description' => $this->description,
            'type' => $this->type->value,
            'status' => $this->status->value,
            'effective_status' => $this->effectiveStatus()->value,
            'is_accepting_applications' => $this->isAcceptingApplications(),
            'registration_deadline' => $this->registration_deadline->toIso8601String(),
            'mode' => $this->mode->value,
            'location' => $this->location,
            'commitment_hours_per_week' => $this->commitment_hours_per_week,
            'creator' => ['user_id' => $this->creator->user_id, 'full_name' => $this->creator->full_name],
            'roles' => $roles->map(fn ($r) => [
                'role_id' => $r->role_id,
                'role_name' => $r->role_name,
                'slots_needed' => $r->slots_needed,
                'remaining_slots' => max(0, $r->slots_needed - (int) $r->accepted_count),
            ]),
            'total_remaining_slots' => $remaining,
            'skills' => $skills->pluck('name')->take(6),
            'is_owner' => $isOwner,
            // Skor pengguna yang login; null untuk tamu dan campaign milik sendiri.
            'my_match' => $this->relationLoaded('myMatch') ? $this->getRelation('myMatch') : null,
            'active_applications_count' => $this->when($isOwner, fn () => $roles->sum(fn ($r) => (int) $r->active_applications_count)),
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
