<?php

namespace App\Http\Controllers;

use App\Enums\CampaignStatus;
use App\Enums\CampaignType;
use App\Enums\CollaborationMode;
use App\Http\Resources\CampaignResource;
use App\Http\Resources\CampaignRoleResource;
use App\Http\Resources\CampaignSummaryResource;
use App\Models\Campaign;
use App\Services\CampaignService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class CampaignController extends Controller
{
    private const STATUS_FILTERS = [
        'open' => CampaignStatus::Open,
        'closed' => CampaignStatus::Closed,
        'in_progress' => CampaignStatus::InProgress,
        'completed' => CampaignStatus::Completed,
    ];

    public function __construct(private CampaignService $service) {}

    /** Discovery: search + filter keyword, type, skill, mode, deadline, status (PRD 6.2). */
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'type' => ['nullable', Rule::enum(CampaignType::class)],
            'skill_id' => ['nullable', 'integer'],
            'mode' => ['nullable', Rule::enum(CollaborationMode::class)],
            'deadline_before' => ['nullable', 'date'],
            'status' => ['nullable', Rule::in([...array_keys(self::STATUS_FILTERS), 'all'])],
            'sort' => ['nullable', Rule::in(['deadline', 'newest'])],
        ]);

        $query = $this->withSummaryRelations(Campaign::query())
            ->where('status', '!=', CampaignStatus::Draft->value);

        $status = $filters['status'] ?? 'open';
        if ($status !== 'all') {
            $query->whereEffectiveStatus(self::STATUS_FILTERS[$status]);
        }
        if (filled($filters['q'] ?? null)) {
            $term = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $filters['q']).'%';
            $query->where(fn ($q) => $q->where('title', 'ilike', $term)
                ->orWhere('description', 'ilike', $term)
                ->orWhereHas('roles', fn ($r) => $r->where('role_name', 'ilike', $term)));
        }
        if (isset($filters['type'])) {
            $query->where('type', $filters['type']);
        }
        if (isset($filters['mode'])) {
            $query->where('mode', $filters['mode']);
        }
        if (isset($filters['skill_id'])) {
            $query->whereHas('roles.skills', fn ($s) => $s->where('skills.skill_id', $filters['skill_id']));
        }
        if (isset($filters['deadline_before'])) {
            $query->where('registration_deadline', '<=', \Illuminate\Support\Carbon::parse($filters['deadline_before'])->endOfDay());
        }

        ($filters['sort'] ?? 'deadline') === 'newest'
            ? $query->orderByDesc('created_at')->orderByDesc('campaign_id')
            : $query->orderBy('registration_deadline')->orderBy('campaign_id');

        return CampaignSummaryResource::collection($query->paginate(12)->withQueryString());
    }

    public function mine(Request $request): AnonymousResourceCollection
    {
        $campaigns = $this->withSummaryRelations($request->user()->campaigns()->getQuery())
            ->orderByDesc('updated_at')
            ->get();

        return CampaignSummaryResource::collection($campaigns);
    }

    public function store(Request $request): JsonResponse
    {
        $this->service->ensureCreatorProfileComplete($request->user());
        $data = $this->service->validate($request->all(), partial: false);
        $campaign = $this->service->create($request->user(), $data);

        return (new CampaignResource($this->loadDetail($campaign)))->response()->setStatusCode(201);
    }

    public function show(Request $request, Campaign $campaign): CampaignResource
    {
        // Draft hanya terlihat oleh creator; pengguna lain mendapat 404 agar keberadaannya tidak bocor.
        abort_if($campaign->status === CampaignStatus::Draft && ! $campaign->isOwnedBy($request->user('sanctum')), 404);

        return new CampaignResource($this->loadDetail($campaign));
    }

    public function update(Request $request, Campaign $campaign): CampaignResource
    {
        $this->authorizeOwner($request, $campaign);
        $data = $this->service->validate($request->all(), partial: true);

        return new CampaignResource($this->loadDetail($this->service->update($campaign, $data)));
    }

    public function publish(Request $request, Campaign $campaign): CampaignResource
    {
        $this->authorizeOwner($request, $campaign);

        return new CampaignResource($this->loadDetail($this->service->publish($campaign, $request->user())));
    }

    public function updateStatus(Request $request, Campaign $campaign): CampaignResource
    {
        $this->authorizeOwner($request, $campaign);
        $data = $request->validate(['status' => ['required', Rule::enum(CampaignStatus::class)]]);

        return new CampaignResource($this->loadDetail($this->service->changeStatus($campaign, CampaignStatus::from($data['status']))));
    }

    public function storeRole(Request $request, Campaign $campaign): JsonResponse
    {
        $this->authorizeOwner($request, $campaign);
        $role = $this->service->addRole($campaign, $this->service->validateRole($request->all()));
        $role->load('skills')->loadCount(CampaignService::roleCounts());

        return response()->json(CampaignRoleResource::make($role, forOwner: true), 201);
    }

    private function authorizeOwner(Request $request, Campaign $campaign): void
    {
        abort_unless($campaign->isOwnedBy($request->user()), 403, 'Hanya creator campaign yang dapat melakukan tindakan ini.');
    }

    private function withSummaryRelations(Builder $query): Builder
    {
        return $query->with([
            'creator:user_id,full_name',
            'roles' => fn ($r) => $r->withCount(CampaignService::roleCounts()),
            'roles.skills',
        ]);
    }

    private function loadDetail(Campaign $campaign): Campaign
    {
        return $campaign->fresh()->load([
            'creator',
            'team',
            'meetingSlots',
            'roles' => fn ($r) => $r->withCount(CampaignService::roleCounts()),
            'roles.skills',
        ]);
    }
}
