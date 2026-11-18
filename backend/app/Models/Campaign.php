<?php

namespace App\Models;

use App\Models\Concerns\StoresUtcTimestamps;
use App\Enums\CampaignStatus;
use App\Enums\CampaignType;
use App\Enums\CollaborationMode;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Campaign extends Model
{
    use StoresUtcTimestamps;

    protected $primaryKey = 'campaign_id';

    protected $fillable = [
        'creator_id', 'title', 'type', 'description', 'expected_output', 'registration_deadline',
        'collaboration_start', 'collaboration_end', 'mode', 'location', 'commitment_hours_per_week', 'status',
    ];

    protected function casts(): array
    {
        return [
            'type' => CampaignType::class,
            'status' => CampaignStatus::class,
            'mode' => CollaborationMode::class,
            'registration_deadline' => 'datetime',
            'collaboration_start' => 'date:Y-m-d',
            'collaboration_end' => 'date:Y-m-d',
            'commitment_hours_per_week' => 'float',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'creator_id');
    }

    public function roles(): HasMany
    {
        return $this->hasMany(CampaignRole::class, 'campaign_id');
    }

    public function meetingSlots(): HasMany
    {
        return $this->hasMany(CampaignMeetingSlot::class, 'campaign_id');
    }

    public function team(): HasOne
    {
        return $this->hasOne(Team::class, 'campaign_id');
    }

    public function isDeadlinePassed(): bool
    {
        return $this->registration_deadline->isPast();
    }

    /** Campaign hanya menerima lamaran bila Open dan deadline belum lewat (PRD 11.6). */
    public function isAcceptingApplications(): bool
    {
        return $this->status === CampaignStatus::Open && ! $this->isDeadlinePassed();
    }

    /** Status yang ditampilkan: Open yang lewat deadline dianggap Closed tanpa cron (asumsi #9). */
    public function effectiveStatus(): CampaignStatus
    {
        return $this->status === CampaignStatus::Open && $this->isDeadlinePassed() ? CampaignStatus::Closed : $this->status;
    }

    public function isOwnedBy(?User $user): bool
    {
        return $user !== null && $this->creator_id === $user->user_id;
    }

    /** Filter berdasarkan status efektif; "open" = masih menerima lamaran. */
    public function scopeWhereEffectiveStatus(Builder $query, CampaignStatus $status): Builder
    {
        return match ($status) {
            CampaignStatus::Open => $query->where('status', CampaignStatus::Open->value)->where('registration_deadline', '>', now()),
            CampaignStatus::Closed => $query->where(fn ($q) => $q
                ->where('status', CampaignStatus::Closed->value)
                ->orWhere(fn ($q) => $q->where('status', CampaignStatus::Open->value)->where('registration_deadline', '<=', now()))),
            default => $query->where('status', $status->value),
        };
    }
}
