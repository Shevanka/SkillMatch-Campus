<?php

namespace App\Services;

use App\Enums\ApplicationStatus;
use App\Enums\CampaignStatus;
use App\Models\AppNotification;
use App\Models\Application;
use App\Models\Campaign;
use App\Models\CampaignRole;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Keputusan creator atas lamaran (PRD 6.2 Creator dashboard, 11.7 Acceptance transaction).
 * Creator selalu memutuskan sendiri; tidak ada auto-reject berdasarkan skor (PRD 7.7).
 */
class ReviewService
{
    /** Pending -> Reviewed, pelamar diberi notifikasi (PRD 18 Review). */
    public function review(User $creator, Application $application): Application
    {
        return DB::transaction(function () use ($creator, $application) {
            [$application, $campaign, $role] = $this->lockForDecision($creator, $application);
            if ($application->application_status !== ApplicationStatus::Pending) {
                $this->fail($application, 'ditandai ditinjau');
            }

            $application->update(['application_status' => ApplicationStatus::Reviewed]);
            $this->notify($application, 'application_reviewed', "Lamaran Anda sebagai {$role->role_name} di \"{$campaign->title}\" sedang ditinjau creator.");

            return $application;
        });
    }

    /**
     * Terima pelamar (PRD 11.7):
     * kunci lamaran, role, dan campaign; cek kuota; ubah status; buat tim bila belum ada;
     * tambah anggota; notifikasi; campaign menjadi In Progress bila semua role penuh.
     */
    public function accept(User $creator, Application $application): Application
    {
        return DB::transaction(function () use ($creator, $application) {
            [$application, $campaign, $role] = $this->lockForDecision($creator, $application);
            if (! $application->application_status->isActive()) {
                $this->fail($application, 'diterima');
            }

            $accepted = Application::where('role_id', $role->role_id)
                ->where('application_status', ApplicationStatus::Accepted->value)
                ->count();
            if ($accepted >= $role->slots_needed) {
                throw ValidationException::withMessages(['application' => "Semua slot {$role->role_name} sudah terisi."]);
            }

            $team = Team::firstOrCreate(['campaign_id' => $campaign->campaign_id], ['team_name' => $campaign->title]);
            if ($team->wasRecentlyCreated) {
                TeamMember::create(['team_id' => $team->team_id, 'user_id' => $campaign->creator_id, 'role_id' => null]);
            }
            if ($team->hasMember($application->applicant_id)) {
                throw ValidationException::withMessages(['application' => 'Pelamar ini sudah menjadi anggota tim campaign ini.']);
            }

            $application->update(['application_status' => ApplicationStatus::Accepted]);
            TeamMember::create(['team_id' => $team->team_id, 'user_id' => $application->applicant_id, 'role_id' => $role->role_id]);
            $this->notify($application, 'application_accepted', "Selamat! Lamaran Anda sebagai {$role->role_name} di \"{$campaign->title}\" diterima. Workspace tim sudah bisa dibuka.");

            if ($this->allRolesFilled($campaign)) {
                $campaign->update(['status' => CampaignStatus::InProgress]);
            }

            return $application;
        });
    }

    public function reject(User $creator, Application $application): Application
    {
        return DB::transaction(function () use ($creator, $application) {
            [$application, $campaign, $role] = $this->lockForDecision($creator, $application);
            if (! $application->application_status->isActive()) {
                $this->fail($application, 'ditolak');
            }

            $application->update(['application_status' => ApplicationStatus::Rejected]);
            $this->notify($application, 'application_rejected', "Lamaran Anda sebagai {$role->role_name} di \"{$campaign->title}\" belum dapat diterima. Terima kasih sudah melamar.");

            return $application;
        });
    }

    /**
     * Urutan kunci tetap: lamaran -> role -> campaign, agar dua keputusan bersamaan tidak deadlock
     * dan pengecekan kuota tidak bisa dilewati (overbooking).
     *
     * @return array{0: Application, 1: Campaign, 2: CampaignRole}
     */
    private function lockForDecision(User $creator, Application $application): array
    {
        $application = Application::whereKey($application->application_id)->lockForUpdate()->firstOrFail();
        $role = CampaignRole::whereKey($application->role_id)->lockForUpdate()->firstOrFail();
        $campaign = Campaign::whereKey($role->campaign_id)->lockForUpdate()->firstOrFail();

        abort_unless($campaign->creator_id === $creator->user_id, 403, 'Hanya creator campaign yang dapat meninjau lamaran.');
        if (in_array($campaign->status, [CampaignStatus::Draft, CampaignStatus::Completed], true)) {
            throw ValidationException::withMessages(['application' => 'Campaign berstatus '.$campaign->status->value.' tidak dapat memproses lamaran.']);
        }

        return [$application, $campaign, $role];
    }

    private function allRolesFilled(Campaign $campaign): bool
    {
        return $campaign->roles()
            ->withCount(['applications as accepted' => fn ($q) => $q->where('application_status', ApplicationStatus::Accepted->value)])
            ->get()
            ->every(fn ($r) => $r->accepted >= $r->slots_needed);
    }

    private function notify(Application $application, string $type, string $message): void
    {
        AppNotification::create([
            'user_id' => $application->applicant_id,
            'type' => $type,
            'message' => $message,
            'related_entity_type' => 'application',
            'related_entity_id' => $application->application_id,
        ]);
    }

    private function fail(Application $application, string $action): never
    {
        throw ValidationException::withMessages([
            'application' => 'Lamaran berstatus '.$application->application_status->value." tidak dapat {$action}.",
        ]);
    }
}
