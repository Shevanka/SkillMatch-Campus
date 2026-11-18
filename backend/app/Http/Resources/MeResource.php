<?php

namespace App\Http\Resources;

use App\Services\ProfileCompleteness;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Profil lengkap milik pengguna sendiri (termasuk email dan jadwal detail). */
class MeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $this->resource->loadMissing(['skills', 'availability', 'portfolios']);
        $completeness = app(ProfileCompleteness::class)->evaluate($this->resource);
        unset($completeness['ratio']);

        return [
            'user_id' => $this->user_id,
            'full_name' => $this->full_name,
            'email' => $this->email,
            'study_program' => $this->study_program,
            'cohort_year' => $this->cohort_year,
            'domicile' => $this->domicile,
            'bio' => $this->bio,
            'interest_category' => $this->interest_category,
            'preferred_mode' => $this->preferred_mode?->value,
            'goal' => $this->goal?->value,
            'open_to_collaborate' => $this->open_to_collaborate,
            'skills' => SkillResource::collection($this->skills->sortBy('skill_name')->values()),
            'availability' => $this->availability->sortBy(['day_of_week', 'start_time'])->values()->map(fn ($a) => [
                'availability_id' => $a->availability_id,
                'day_of_week' => $a->day_of_week,
                'start_time' => substr($a->start_time, 0, 5),
                'end_time' => substr($a->end_time, 0, 5),
            ]),
            'portfolios' => PortfolioResource::collection($this->portfolios->sortByDesc('project_date')->values()),
            'completeness' => $completeness,
            'created_at' => $this->created_at,
        ];
    }
}
