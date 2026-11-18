<?php

namespace App\Models;

use App\Models\Concerns\StoresUtcTimestamps;
use App\Enums\CollaborationGoal;
use App\Enums\CollaborationMode;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use StoresUtcTimestamps;

    use HasApiTokens, HasFactory;

    protected $primaryKey = 'user_id';

    protected $fillable = [
        'full_name', 'email', 'password_hash', 'study_program', 'cohort_year', 'domicile', 'bio',
        'interest_category', 'preferred_mode', 'goal', 'open_to_collaborate',
    ];

    protected $hidden = ['password_hash'];

    protected function casts(): array
    {
        return [
            'password_hash' => 'hashed',
            'cohort_year' => 'integer',
            'preferred_mode' => CollaborationMode::class,
            'goal' => CollaborationGoal::class,
            'open_to_collaborate' => 'boolean',
        ];
    }

    /** Kolom password mengikuti DDL PRD (password_hash). */
    public function getAuthPasswordName(): string
    {
        return 'password_hash';
    }

    public function getRememberTokenName(): ?string
    {
        return null;
    }

    public function skills(): BelongsToMany
    {
        return $this->belongsToMany(Skill::class, 'user_skills', 'user_id', 'skill_id')
            ->using(UserSkill::class)
            ->withPivot('proficiency_level');
    }

    public function portfolios(): HasMany
    {
        return $this->hasMany(Portfolio::class, 'user_id');
    }

    public function availability(): HasMany
    {
        return $this->hasMany(Availability::class, 'user_id');
    }

    public function campaigns(): HasMany
    {
        return $this->hasMany(Campaign::class, 'creator_id');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'applicant_id');
    }

    public function appNotifications(): HasMany
    {
        return $this->hasMany(AppNotification::class, 'user_id');
    }
}
