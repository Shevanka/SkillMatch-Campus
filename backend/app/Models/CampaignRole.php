<?php

namespace App\Models;

use App\Enums\ApplicationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CampaignRole extends Model
{
    protected $primaryKey = 'role_id';

    public $timestamps = false;

    protected $fillable = [
        'campaign_id', 'role_name', 'slots_needed', 'requirements', 'screening_question', 'strict_required_skills',
    ];

    protected function casts(): array
    {
        return [
            'slots_needed' => 'integer',
            'strict_required_skills' => 'boolean',
        ];
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class, 'campaign_id');
    }

    public function skills(): BelongsToMany
    {
        return $this->belongsToMany(Skill::class, 'campaign_role_skills', 'role_id', 'skill_id')
            ->using(CampaignRoleSkill::class)
            ->withPivot('minimum_proficiency', 'is_required');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'role_id');
    }

    public function acceptedCount(): int
    {
        return $this->applications()->where('application_status', ApplicationStatus::Accepted->value)->count();
    }
}
