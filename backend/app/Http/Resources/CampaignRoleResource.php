<?php

namespace App\Http\Resources;

use App\Models\CampaignRole;

/** Membutuhkan withCount dari CampaignService::roleCounts() dan relasi skills. */
final class CampaignRoleResource
{
    public static function make(CampaignRole $role, bool $forOwner = false): array
    {
        $accepted = (int) ($role->accepted_count ?? $role->acceptedCount());

        $data = [
            'role_id' => $role->role_id,
            'role_name' => $role->role_name,
            'slots_needed' => $role->slots_needed,
            'accepted_count' => $accepted,
            'remaining_slots' => max(0, $role->slots_needed - $accepted),
            'is_filled' => $accepted >= $role->slots_needed,
            'requirements' => $role->requirements,
            'screening_question' => $role->screening_question,
            'strict_required_skills' => $role->strict_required_skills,
            'skills' => $role->skills
                ->sortBy([fn ($a, $b) => $b->pivot->is_required <=> $a->pivot->is_required, fn ($a, $b) => strcmp($a->skill_name, $b->skill_name)])
                ->values()
                ->map(fn ($s) => [
                    'skill_id' => $s->skill_id,
                    'skill_name' => $s->skill_name,
                    'minimum_proficiency' => $s->pivot->minimum_proficiency->value,
                    'is_required' => $s->pivot->is_required,
                ])
                ->all(),
        ];

        if ($forOwner) {
            $data['active_applications_count'] = (int) ($role->active_applications_count ?? 0);
        }

        return $data;
    }
}
