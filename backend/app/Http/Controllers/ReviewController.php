<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\Campaign;
use App\Services\ProfileCompleteness;
use App\Services\ReviewService;
use App\Support\Days;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Dasbor pelamar untuk creator (PRD 6.2) dan keputusan review/accept/reject (PRD 12). */
class ReviewController extends Controller
{
    public function __construct(
        private readonly ReviewService $reviews,
        private readonly ProfileCompleteness $completeness,
    ) {}

    /** GET /campaigns/{campaign}/applications: per role, diurutkan dari skor tertinggi. */
    public function index(Request $request, Campaign $campaign): JsonResponse
    {
        abort_unless($campaign->isOwnedBy($request->user()), 403, 'Hanya creator campaign yang dapat melihat daftar pelamar.');

        $campaign->load([
            'roles.skills',
            'roles.applications' => fn ($q) => $q->orderByRaw('match_score DESC NULLS LAST')->orderBy('applied_at')->orderBy('application_id'),
            'roles.applications.applicant.skills',
            'roles.applications.applicant.portfolios',
            'roles.applications.applicant.availability',
        ]);

        $roles = $campaign->roles->sortBy('role_id')->values()->map(function ($role) {
            $accepted = $role->applications->where('application_status', ApplicationStatus::Accepted)->count();

            return [
                'role_id' => $role->role_id,
                'role_name' => $role->role_name,
                'slots_needed' => $role->slots_needed,
                'accepted_count' => $accepted,
                'remaining_slots' => max(0, $role->slots_needed - $accepted),
                'screening_question' => $role->screening_question,
                'skills' => $role->skills->sortByDesc('pivot.is_required')->values()->map(fn ($s) => [
                    'skill_id' => $s->skill_id,
                    'skill_name' => $s->skill_name,
                    'minimum_proficiency' => $s->pivot->minimum_proficiency->value,
                    'is_required' => $s->pivot->is_required,
                ]),
                'applications' => $role->applications->map(fn (Application $a) => $this->applicationRow($a))->values(),
            ];
        });

        return response()->json([
            'campaign_id' => $campaign->campaign_id,
            'title' => $campaign->title,
            'effective_status' => $campaign->effectiveStatus()->value,
            'roles' => $roles,
        ]);
    }

    public function review(Request $request, Application $application): JsonResponse
    {
        return $this->respond($this->reviews->review($request->user(), $application));
    }

    public function accept(Request $request, Application $application): JsonResponse
    {
        return $this->respond($this->reviews->accept($request->user(), $application));
    }

    public function reject(Request $request, Application $application): JsonResponse
    {
        return $this->respond($this->reviews->reject($request->user(), $application));
    }

    private function respond(Application $application): JsonResponse
    {
        return response()->json($this->applicationRow($application->fresh()->load(['applicant.skills', 'applicant.portfolios', 'applicant.availability'])));
    }

    /** Ringkasan bukti pelamar: profil publik (tanpa email dan jam persis) + lamaran + alasan skor. */
    private function applicationRow(Application $a): array
    {
        $u = $a->applicant;

        return [
            'application_id' => $a->application_id,
            'role_id' => $a->role_id,
            'status' => $a->application_status->value,
            'match_score' => $a->match_score,
            'match_explanation' => $a->match_explanation,
            'cover_letter' => $a->cover_letter,
            'screening_answer' => $a->screening_answer,
            'applied_at' => $a->applied_at->toIso8601String(),
            'updated_at' => $a->updated_at->toIso8601String(),
            'applicant' => [
                'user_id' => $u->user_id,
                'full_name' => $u->full_name,
                'study_program' => $u->study_program,
                'cohort_year' => $u->cohort_year,
                'preferred_mode' => $u->preferred_mode?->value,
                'goal' => $u->goal?->value,
                'completeness_percentage' => $this->completeness->evaluate($u)['percentage'],
                'skills' => $u->skills->map(fn ($s) => ['skill_id' => $s->skill_id, 'skill_name' => $s->skill_name, 'proficiency_level' => $s->pivot->proficiency_level->value])->values(),
                'portfolios' => $u->portfolios->map(fn ($p) => ['portfolio_id' => $p->portfolio_id, 'title' => $p->title, 'project_url' => $p->project_url])->values(),
                'availability_summary' => Days::generalize($u->availability),
            ],
        ];
    }
}
