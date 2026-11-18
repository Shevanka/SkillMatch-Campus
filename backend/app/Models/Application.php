<?php

namespace App\Models;

use App\Models\Concerns\StoresUtcTimestamps;
use App\Enums\ApplicationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Application extends Model
{
    use StoresUtcTimestamps;

    protected $primaryKey = 'application_id';

    const CREATED_AT = 'applied_at';

    protected $fillable = [
        'role_id', 'applicant_id', 'cover_letter', 'screening_answer', 'match_score', 'match_explanation',
        'application_status',
    ];

    protected function casts(): array
    {
        return [
            'application_status' => ApplicationStatus::class,
            'match_score' => 'float',
            'match_explanation' => 'array',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(CampaignRole::class, 'role_id');
    }

    public function applicant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'applicant_id');
    }
}
