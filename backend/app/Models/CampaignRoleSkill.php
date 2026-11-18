<?php

namespace App\Models;

use App\Enums\ProficiencyLevel;
use Illuminate\Database\Eloquent\Relations\Pivot;

class CampaignRoleSkill extends Pivot
{
    protected $table = 'campaign_role_skills';

    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'minimum_proficiency' => ProficiencyLevel::class,
            'is_required' => 'boolean',
        ];
    }
}
