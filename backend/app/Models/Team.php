<?php

namespace App\Models;

use App\Models\Concerns\StoresUtcTimestamps;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Team extends Model
{
    use StoresUtcTimestamps;

    protected $primaryKey = 'team_id';

    const UPDATED_AT = null;

    protected $fillable = [
        'campaign_id', 'team_name', 'communication_url', 'repository_url', 'task_board_url', 'first_meeting_at',
    ];

    protected function casts(): array
    {
        return ['first_meeting_at' => 'datetime'];
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class, 'campaign_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(TeamMember::class, 'team_id');
    }

    public function hasMember(int $userId): bool
    {
        return $this->members()->where('user_id', $userId)->exists();
    }
}
