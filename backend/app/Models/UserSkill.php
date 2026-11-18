<?php

namespace App\Models;

use App\Enums\ProficiencyLevel;
use Illuminate\Database\Eloquent\Relations\Pivot;

class UserSkill extends Pivot
{
    protected $table = 'user_skills';

    public $timestamps = false;

    protected function casts(): array
    {
        return ['proficiency_level' => ProficiencyLevel::class];
    }
}
