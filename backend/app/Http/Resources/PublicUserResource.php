<?php

namespace App\Http\Resources;

use App\Services\ProfileCompleteness;
use App\Support\Days;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Profil publik: tanpa email dan tanpa jam persis; availability diringkas menjadi hari + bagian hari (PRD 12 & 16).
 */
class PublicUserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $this->resource->loadMissing(['skills', 'availability', 'portfolios']);

        return [
            'user_id' => $this->user_id,
            'full_name' => $this->full_name,
            'study_program' => $this->study_program,
            'cohort_year' => $this->cohort_year,
            'domicile' => $this->domicile,
            'bio' => $this->bio,
            'interest_category' => $this->interest_category,
            'preferred_mode' => $this->preferred_mode?->value,
            'goal' => $this->goal?->value,
            'open_to_collaborate' => $this->open_to_collaborate,
            'skills' => SkillResource::collection($this->skills->sortBy('skill_name')->values()),
            'availability_summary' => Days::generalize($this->availability),
            'portfolios' => PortfolioResource::collection($this->portfolios->sortByDesc('project_date')->values()),
            'completeness_percentage' => app(ProfileCompleteness::class)->evaluate($this->resource)['percentage'],
        ];
    }
}
