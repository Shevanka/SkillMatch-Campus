<?php

namespace App\Services;

use App\Enums\ApplicationStatus;
use App\Enums\CollaborationGoal;
use App\Enums\CollaborationMode;
use App\Enums\ProficiencyLevel;
use App\Models\Campaign;
use App\Models\CampaignRole;
use App\Models\User;
use App\Support\Days;
use Illuminate\Support\Collection;

/**
 * Rule-based weighted matching (PRD 7).
 *
 * Score = 35% skill + 20% proficiency + 20% jadwal + 10% tujuan + 10% mode + 5% kelengkapan.
 * Setiap komponen bernilai 0..1 dan menghasilkan alasan yang dapat dibaca (PRD 7.5).
 * Tidak ada atribut sensitif yang dipakai (PRD 7.7).
 */
class MatchScoringService
{
    public const VERSION = 1;

    /** key => [label, bobot] */
    public const WEIGHTS = [
        'skill' => ['Kecocokan skill', 35],
        'proficiency' => ['Level kemahiran', 20],
        'schedule' => ['Kecocokan jadwal', 20],
        'goal' => ['Kesamaan tujuan', 10],
        'mode' => ['Mode kolaborasi', 10],
        'completeness' => ['Kelengkapan profil', 5],
    ];

    /** Pasangan tujuan yang dianggap berdekatan (asumsi #4), bernilai 0,5. */
    private const ADJACENT_GOALS = [
        ['Competition', 'Project'],
        ['Project', 'Research'],
        ['Study', 'Research'],
        ['Organization', 'Project'],
    ];

    private const GOAL_LABEL = [
        'Study' => 'Belajar',
        'Competition' => 'Kompetisi',
        'Project' => 'Proyek',
        'Research' => 'Riset',
        'Organization' => 'Organisasi',
    ];

    public function __construct(private readonly ProfileCompleteness $completeness) {}

    /**
     * @return array{score: float, components: array<string, array>, reasons: list<array{status: string, text: string, component: string}>, strict_unmet: bool, version: int}
     */
    public function score(User $user, CampaignRole $role): array
    {
        $user->loadMissing(['skills', 'availability', 'portfolios']);
        $role->loadMissing(['skills', 'campaign.meetingSlots']);

        $userLevels = $user->skills->mapWithKeys(fn ($s) => [
            $s->skill_id => ProficiencyLevel::from($s->pivot->proficiency_level instanceof ProficiencyLevel ? $s->pivot->proficiency_level->value : $s->pivot->proficiency_level),
        ]);

        $parts = [
            'skill' => $this->skill($role, $userLevels),
            'proficiency' => $this->proficiency($role, $userLevels),
            'schedule' => $this->schedule($role, $user),
            'goal' => $this->goal($role, $user),
            'mode' => $this->mode($role, $user),
            'completeness' => $this->completenessPart($user),
        ];

        $total = 0.0;
        $components = [];
        $reasons = [];
        foreach (self::WEIGHTS as $key => [$label, $weight]) {
            $value = max(0.0, min(1.0, $parts[$key]['value']));
            $points = round($value * $weight, 2);
            $total += $value * $weight;
            $components[$key] = ['label' => $label, 'weight' => $weight, 'value' => round($value, 4), 'points' => $points];
            foreach ($parts[$key]['reasons'] as $reason) {
                $reasons[] = [...$reason, 'component' => $key];
            }
        }

        return [
            'version' => self::VERSION,
            'score' => round(max(0.0, min(100.0, $total)), 2),
            'components' => $components,
            'reasons' => $reasons,
            'strict_unmet' => $role->strict_required_skills && $parts['skill']['required_missing'] > 0,
        ];
    }

    /**
     * Role paling cocok di satu campaign, untuk daftar Jelajahi.
     * Role yang sedang dilamar didahulukan. Selain itu dipilih dari role yang masih bisa dilamar;
     * role strict yang belum terpenuhi hanya dipakai bila tidak ada pilihan lain.
     *
     * @param  Collection  $applications  lamaran pengguna, key = role_id
     */
    public function bestRole(User $user, Campaign $campaign, Collection $applications): ?array
    {
        $roles = $campaign->roles->sortBy('role_id');
        $active = $roles->first(fn ($r) => in_array($applications->get($r->role_id)?->application_status, [
            ApplicationStatus::Pending, ApplicationStatus::Reviewed, ApplicationStatus::Accepted,
        ], true));
        $available = $roles->filter(fn ($r) => (int) $r->accepted_count < $r->slots_needed && ! $applications->has($r->role_id));
        $candidates = $active ? collect([$active]) : ($available->isEmpty() ? $roles : $available);

        $best = $candidates
            ->map(fn ($role) => ['role' => $role, 'match' => $this->score($user, $role->setRelation('campaign', $campaign))])
            ->sortBy([['match.strict_unmet', 'asc'], ['match.score', 'desc']])
            ->first();

        return $best ? [
            'role_id' => $best['role']->role_id,
            'role_name' => $best['role']->role_name,
            'score' => $best['match']['score'],
            'reasons' => $best['match']['reasons'],
            'application_status' => $active ? $applications->get($active->role_id)->application_status->value : null,
        ] : null;
    }

    /** Skill Match = 80% wajib + 20% opsional; bila salah satu kelompok kosong, kelompok lain 100% (asumsi #6). */
    private function skill(CampaignRole $role, Collection $userLevels): array
    {
        $required = $role->skills->filter(fn ($s) => $s->pivot->is_required);
        $optional = $role->skills->reject(fn ($s) => $s->pivot->is_required);

        if ($role->skills->isEmpty()) {
            return ['value' => 1.0, 'required_missing' => 0, 'reasons' => [$this->reason('ok', 'Role ini tidak mensyaratkan skill tertentu')]];
        }

        $reqMatched = $required->filter(fn ($s) => $userLevels->has($s->skill_id))->count();
        $optMatched = $optional->filter(fn ($s) => $userLevels->has($s->skill_id))->count();
        $reqRatio = $required->isEmpty() ? null : $reqMatched / $required->count();
        $optRatio = $optional->isEmpty() ? null : $optMatched / $optional->count();

        $value = match (true) {
            $reqRatio !== null && $optRatio !== null => 0.8 * $reqRatio + 0.2 * $optRatio,
            $reqRatio !== null => $reqRatio,
            default => $optRatio,
        };

        $reasons = [];
        if ($required->isNotEmpty()) {
            $missing = $required->reject(fn ($s) => $userLevels->has($s->skill_id))->pluck('skill_name');
            $text = "{$reqMatched} dari {$required->count()} skill wajib terpenuhi";
            $reasons[] = $this->reason(
                $reqMatched === $required->count() ? 'ok' : ($reqMatched > 0 ? 'partial' : 'missing'),
                $missing->isEmpty() ? $text : $text.' (belum: '.$missing->join(', ').')',
            );
        }
        if ($optional->isNotEmpty()) {
            $reasons[] = $this->reason($optMatched === $optional->count() ? 'ok' : ($optMatched > 0 ? 'partial' : 'missing'), "{$optMatched} dari {$optional->count()} skill opsional dimiliki");
        }

        return ['value' => $value, 'required_missing' => $required->count() - $reqMatched, 'reasons' => $reasons];
    }

    /** Rata-rata fit level per skill role: memenuhi 1, satu level di bawah 0,5, lainnya 0 (PRD 7.3, asumsi #6). */
    private function proficiency(CampaignRole $role, Collection $userLevels): array
    {
        if ($role->skills->isEmpty()) {
            return ['value' => 1.0, 'reasons' => []];
        }

        $sum = 0.0;
        $reasons = [];
        foreach ($role->skills as $skill) {
            $min = $skill->pivot->minimum_proficiency instanceof ProficiencyLevel
                ? $skill->pivot->minimum_proficiency
                : ProficiencyLevel::from($skill->pivot->minimum_proficiency);
            $have = $userLevels->get($skill->skill_id);
            if ($have === null) {
                continue; // sudah dijelaskan di komponen skill, bernilai 0
            }
            $gap = $have->rank() - $min->rank();
            if ($gap >= 0) {
                $sum += 1;
                $reasons[] = $this->reason('ok', "{$skill->skill_name} {$have->value} memenuhi minimum {$min->value}");
            } elseif ($gap === -1) {
                $sum += 0.5;
                $reasons[] = $this->reason('partial', "{$skill->skill_name} {$have->value}, satu level di bawah minimum {$min->value}");
            } else {
                $reasons[] = $this->reason('missing', "{$skill->skill_name} {$have->value}, jauh di bawah minimum {$min->value}");
            }
        }

        return ['value' => $sum / $role->skills->count(), 'reasons' => $reasons];
    }

    /** Slot kompatibel bila seluruh rentangnya tercakup availability di hari yang sama (asumsi #7). */
    private function schedule(CampaignRole $role, User $user): array
    {
        $slots = $role->campaign->meetingSlots->sortBy(['day_of_week', 'start_time'])->values();
        if ($slots->isEmpty()) {
            return ['value' => 1.0, 'reasons' => [$this->reason('ok', 'Jadwal fleksibel, disepakati bersama tim')]];
        }

        $free = $this->mergedAvailability($user);
        $reasons = [];
        $compatible = 0;
        foreach ($slots as $slot) {
            $start = $this->minutes($slot->start_time);
            $end = $this->minutes($slot->end_time);
            $ok = collect($free[$slot->day_of_week] ?? [])->contains(fn ($r) => $r[0] <= $start && $r[1] >= $end);
            $label = Days::name($slot->day_of_week).' '.Days::time($slot->start_time).'–'.Days::time($slot->end_time);
            if ($ok) {
                $compatible++;
                $reasons[] = $this->reason('ok', "Tersedia {$label}");
            } else {
                $reasons[] = $this->reason('missing', "Belum tersedia {$label}");
            }
        }

        return ['value' => $compatible / $slots->count(), 'reasons' => $reasons];
    }

    private function goal(CampaignRole $role, User $user): array
    {
        $target = $role->campaign->type->goal()->value;
        $mine = $user->goal instanceof CollaborationGoal ? $user->goal->value : $user->goal;

        if ($mine === null) {
            return ['value' => 0.0, 'reasons' => [$this->reason('missing', 'Tujuan utama belum diisi di profil')]];
        }
        if ($mine === $target) {
            return ['value' => 1.0, 'reasons' => [$this->reason('ok', 'Tujuan sama: '.self::GOAL_LABEL[$target])]];
        }
        foreach (self::ADJACENT_GOALS as $pair) {
            if (in_array($mine, $pair, true) && in_array($target, $pair, true)) {
                return ['value' => 0.5, 'reasons' => [$this->reason('partial', 'Tujuan berdekatan: '.self::GOAL_LABEL[$mine].' dan '.self::GOAL_LABEL[$target])]];
            }
        }

        return ['value' => 0.0, 'reasons' => [$this->reason('missing', 'Tujuan berbeda: '.self::GOAL_LABEL[$mine].' dan '.self::GOAL_LABEL[$target])]];
    }

    /** Sama 1, salah satu Hybrid 0,5, Online vs Offline 0, belum diisi 0 (asumsi #5). */
    private function mode(CampaignRole $role, User $user): array
    {
        $target = $role->campaign->mode instanceof CollaborationMode ? $role->campaign->mode->value : $role->campaign->mode;
        $mine = $user->preferred_mode instanceof CollaborationMode ? $user->preferred_mode->value : $user->preferred_mode;

        if ($mine === null) {
            return ['value' => 0.0, 'reasons' => [$this->reason('missing', 'Mode kolaborasi belum diisi di profil')]];
        }
        if ($mine === $target) {
            return ['value' => 1.0, 'reasons' => [$this->reason('ok', "Mode sama: {$target}")]];
        }
        if ($mine === 'Hybrid' || $target === 'Hybrid') {
            return ['value' => 0.5, 'reasons' => [$this->reason('partial', "Mode berbeda ({$mine} dan {$target}), tetapi hybrid dapat menyesuaikan")]];
        }

        return ['value' => 0.0, 'reasons' => [$this->reason('missing', "Mode tidak cocok: {$mine} dan {$target}")]];
    }

    private function completenessPart(User $user): array
    {
        $ratio = $this->completeness->ratio($user);
        $pct = (int) round($ratio * 100);
        $hasPortfolio = $user->portfolios->isNotEmpty();

        return ['value' => $ratio, 'reasons' => [
            $this->reason($pct >= 80 ? 'ok' : 'partial', "Profil {$pct}% lengkap".($hasPortfolio ? ', ada portofolio' : ', belum ada portofolio')),
        ]];
    }

    /** Availability per hari, rentang yang bersambung digabung. @return array<int, list<array{0:int,1:int}>> */
    private function mergedAvailability(User $user): array
    {
        $byDay = [];
        foreach ($user->availability as $a) {
            $byDay[$a->day_of_week][] = [$this->minutes($a->start_time), $this->minutes($a->end_time)];
        }
        foreach ($byDay as $day => $ranges) {
            usort($ranges, fn ($x, $y) => $x[0] <=> $y[0]);
            $merged = [];
            foreach ($ranges as $r) {
                $last = count($merged) - 1;
                if ($last >= 0 && $r[0] <= $merged[$last][1]) {
                    $merged[$last][1] = max($merged[$last][1], $r[1]);
                } else {
                    $merged[] = $r;
                }
            }
            $byDay[$day] = $merged;
        }

        return $byDay;
    }

    private function minutes(string $time): int
    {
        [$h, $m] = explode(':', $time);

        return (int) $h * 60 + (int) $m;
    }

    private function reason(string $status, string $text): array
    {
        return ['status' => $status, 'text' => $text];
    }
}
