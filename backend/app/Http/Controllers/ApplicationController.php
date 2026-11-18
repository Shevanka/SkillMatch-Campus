<?php

namespace App\Http\Controllers;

use App\Enums\CampaignStatus;
use App\Http\Resources\ApplicationResource;
use App\Http\Resources\CampaignSummaryResource;
use App\Models\Application;
use App\Models\Campaign;
use App\Models\CampaignRole;
use App\Services\ApplicationService;
use App\Services\CampaignService;
use App\Services\MatchScoringService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ApplicationController extends Controller
{
    public function __construct(
        private readonly ApplicationService $applications,
        private readonly MatchScoringService $scoring,
    ) {}

    /** POST /roles/{role}/applications (PRD 12). */
    public function store(Request $request, CampaignRole $role): JsonResponse
    {
        $role->loadMissing('campaign');
        abort_if($role->campaign->status === CampaignStatus::Draft && ! $role->campaign->isOwnedBy($request->user()), 404);

        $data = $request->validate([
            'cover_letter' => ['required', 'string', 'min:20', 'max:500'],
            'screening_answer' => [$role->screening_question ? 'required' : 'nullable', 'string', 'max:2000'],
        ]);

        $application = $this->applications->apply($request->user(), $role, $data);

        return (new ApplicationResource($this->withRelations($application)))->response()->setStatusCode(201);
    }

    /** GET /me/applications: tracker lamaran, terbaru dulu. */
    public function mine(Request $request): AnonymousResourceCollection
    {
        $items = $request->user()->applications()
            ->with(['role.campaign.creator:user_id,full_name'])
            ->orderByDesc('applied_at')
            ->orderByDesc('application_id')
            ->get();

        return ApplicationResource::collection($items);
    }

    /** PATCH /applications/{application}/withdraw */
    public function withdraw(Request $request, Application $application): ApplicationResource
    {
        return new ApplicationResource($this->withRelations($this->applications->withdraw($request->user(), $application)));
    }

    /**
     * GET /campaigns/{campaign}/match: preview skor per role untuk pengguna login, beserta alasan
     * bila tidak dapat melamar. Dihitung langsung, tidak disimpan (asumsi #8).
     */
    public function preview(Request $request, Campaign $campaign): JsonResponse
    {
        $user = $request->user();
        abort_if($campaign->status === CampaignStatus::Draft && ! $campaign->isOwnedBy($user), 404);

        $campaign->load(['meetingSlots', 'roles' => fn ($r) => $r->withCount(CampaignService::roleCounts()), 'roles.skills']);
        $mine = Application::whereIn('role_id', $campaign->roles->pluck('role_id'))
            ->where('applicant_id', $user->user_id)
            ->get()
            ->keyBy('role_id');

        $roles = $campaign->roles->sortBy('role_id')->values()->map(function (CampaignRole $role) use ($user, $campaign, $mine) {
            $role->setRelation('campaign', $campaign);
            $match = $this->scoring->score($user, $role);
            $blockers = $this->applications->blockers($user, $role, $match);
            $application = $mine->get($role->role_id);

            return [
                'role_id' => $role->role_id,
                'match' => $match,
                'can_apply' => $blockers === [],
                'blockers' => $blockers,
                'my_application' => $application ? [
                    'application_id' => $application->application_id,
                    'status' => $application->application_status->value,
                ] : null,
            ];
        });

        return response()->json(['campaign_id' => $campaign->campaign_id, 'roles' => $roles]);
    }

    /**
     * GET /me/recommendations: campaign terbuka yang belum dilamar, diurutkan dari skor role terbaik.
     * Role penuh, campaign sendiri, dan role strict yang tidak terpenuhi tidak direkomendasikan (PRD 7.4).
     */
    public function recommendations(Request $request): JsonResponse
    {
        $user = $request->user()->loadMissing(['skills', 'availability', 'portfolios']);
        $limit = min(20, max(1, (int) $request->query('limit', 6)));

        $appliedRoleIds = $user->applications()->pluck('role_id')->all();
        $campaigns = Campaign::query()
            ->whereEffectiveStatus(CampaignStatus::Open)
            ->where('creator_id', '!=', $user->user_id)
            ->with([
                'creator:user_id,full_name',
                'meetingSlots',
                'roles' => fn ($r) => $r->withCount(CampaignService::roleCounts()),
                'roles.skills',
            ])
            ->get();

        $results = [];
        foreach ($campaigns as $campaign) {
            $best = null;
            foreach ($campaign->roles as $role) {
                if ($role->accepted_count >= $role->slots_needed || in_array($role->role_id, $appliedRoleIds, true)) {
                    continue;
                }
                $role->setRelation('campaign', $campaign);
                $match = $this->scoring->score($user, $role);
                if ($match['strict_unmet']) {
                    continue;
                }
                if ($best === null || $match['score'] > $best['match']['score']) {
                    $best = ['role' => $role, 'match' => $match];
                }
            }
            if ($best !== null) {
                $results[] = ['campaign' => $campaign, ...$best];
            }
        }

        usort($results, fn ($a, $b) => [$b['match']['score'], $a['campaign']->registration_deadline] <=> [$a['match']['score'], $b['campaign']->registration_deadline]);

        return response()->json(array_map(fn ($r) => [
            'campaign' => new CampaignSummaryResource($r['campaign']),
            'role' => ['role_id' => $r['role']->role_id, 'role_name' => $r['role']->role_name],
            'match' => $r['match'],
        ], array_slice($results, 0, $limit)));
    }

    private function withRelations(Application $application): Application
    {
        return $application->fresh()->load(['role.campaign.creator:user_id,full_name']);
    }
}
