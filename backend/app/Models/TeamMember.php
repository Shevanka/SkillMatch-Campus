<?php

namespace App\Models;

use App\Models\Concerns\StoresUtcTimestamps;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Composite PK (team_id, user_id): baris hanya dibuat lewat create(), tidak di-update via Eloquent. */
class TeamMember extends Model
{
    use StoresUtcTimestamps;

    protected $primaryKey = null;

    public $incrementing = false;

    const CREATED_AT = 'joined_at';

    const UPDATED_AT = null;

    protected $fillable = ['team_id', 'user_id', 'role_id'];

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class, 'team_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(CampaignRole::class, 'role_id');
    }
}
