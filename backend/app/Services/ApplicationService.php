<?php

namespace App\Services;

use App\Enums\ApplicationStatus;
use App\Models\AppNotification;
use App\Models\Application;
use App\Models\CampaignRole;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApplicationService
{
    public function __construct(
        private readonly MatchScoringService $scoring,
        private readonly ProfileCompleteness $completeness,
    ) {}

    /**
     * Hard constraints PRD 7.4 (+ profil minimum, asumsi #2).
     * strict_unmet hanya dihitung bila skor sudah tersedia agar tidak menghitung dua kali.
     *
     * @return list<array{code: string, message: string}>
     */
    public function blockers(User $user, CampaignRole $role, ?array $match = null): array
    {
        $role->loadMissing('campaign');
        $campaign = $role->campaign;
        $out = [];

        if ($campaign->creator_id === $user->user_id) {
            $out[] = ['code' => 'is_creator', 'message' => 'Anda adalah creator campaign ini.'];
        }
        if (! $campaign->isAcceptingApplications()) {
            $out[] = ['code' => 'campaign_closed', 'message' => 'Pendaftaran campaign ini sudah ditutup.'];
        }
        if (($role->accepted_count ?? $role->acceptedCount()) >= $role->slots_needed) {
            $out[] = ['code' => 'role_full', 'message' => 'Semua slot role ini sudah terisi.'];
        }
        if (Application::where('role_id', $role->role_id)->where('applicant_id', $user->user_id)->exists()) {
            $out[] = ['code' => 'already_applied', 'message' => 'Anda sudah pernah melamar role ini.'];
        }
        if (! $this->completeness->isMinimumComplete($user)) {
            $out[] = ['code' => 'profile_incomplete', 'message' => 'Lengkapi profil minimum (prodi, angkatan, skill, dan availability) sebelum melamar.'];
        }
        $match ??= $this->scoring->score($user, $role);
        if ($match['strict_unmet']) {
            $out[] = ['code' => 'strict_unmet', 'message' => 'Role ini mewajibkan semua skill wajib terpenuhi.'];
        }

        return $out;
    }

    /** Apply ke role (PRD 18 Apply). Skor dan penjelasan disimpan sebagai snapshot (asumsi #8). */
    public function apply(User $user, CampaignRole $role, array $data): Application
    {
        try {
            return DB::transaction(function () use ($user, $role, $data) {
                // Kunci baris role agar pengecekan slot konsisten dengan proses accept yang berjalan bersamaan.
                $role = CampaignRole::whereKey($role->role_id)->lockForUpdate()->firstOrFail();
                $match = $this->scoring->score($user, $role);
                $blockers = $this->blockers($user, $role, $match);
                if ($blockers !== []) {
                    throw ValidationException::withMessages(['application' => array_column($blockers, 'message')]);
                }

                $application = Application::create([
                    'role_id' => $role->role_id,
                    'applicant_id' => $user->user_id,
                    'cover_letter' => $data['cover_letter'],
                    'screening_answer' => $data['screening_answer'] ?? null,
                    'match_score' => $match['score'],
                    'match_explanation' => $match,
                    'application_status' => ApplicationStatus::Pending,
                ]);

                AppNotification::create([
                    'user_id' => $role->campaign->creator_id,
                    'type' => 'application_received',
                    'message' => "{$user->full_name} melamar sebagai {$role->role_name} di \"{$role->campaign->title}\".",
                    'related_entity_type' => 'application',
                    'related_entity_id' => $application->application_id,
                ]);

                return $application;
            });
        } catch (UniqueConstraintViolationException) {
            // Dua request bersamaan: UNIQUE(role_id, applicant_id) menjadi pengaman terakhir.
            throw ValidationException::withMessages(['application' => 'Anda sudah pernah melamar role ini.']);
        }
    }

    /** Hanya pelamar sendiri, hanya saat Pending/Reviewed (asumsi #10). */
    public function withdraw(User $user, Application $application): Application
    {
        abort_if($application->applicant_id !== $user->user_id, 403, 'Hanya pelamar yang dapat menarik lamaran ini.');

        return DB::transaction(function () use ($application) {
            $application = Application::whereKey($application->application_id)->lockForUpdate()->firstOrFail();
            if (! $application->application_status->isActive()) {
                throw ValidationException::withMessages([
                    'application' => 'Lamaran berstatus '.$application->application_status->value.' tidak dapat ditarik.',
                ]);
            }
            $application->update(['application_status' => ApplicationStatus::Withdrawn]);

            return $application;
        });
    }
}
