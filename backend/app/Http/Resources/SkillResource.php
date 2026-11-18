<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Skill katalog; bila dimuat lewat relasi user, sertakan proficiency_level. */
class SkillResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'skill_id' => $this->skill_id,
            'skill_name' => $this->skill_name,
            'category' => $this->category,
            'proficiency_level' => $this->whenPivotLoaded('user_skills', fn () => $this->pivot->proficiency_level?->value),
        ];
    }
}
