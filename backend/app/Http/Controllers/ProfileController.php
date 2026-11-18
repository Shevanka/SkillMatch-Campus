<?php

namespace App\Http\Controllers;

use App\Enums\CollaborationGoal;
use App\Enums\CollaborationMode;
use App\Enums\ProficiencyLevel;
use App\Http\Resources\MeResource;
use App\Http\Resources\PublicUserResource;
use App\Models\Portfolio;
use App\Models\User;
use App\Services\SkillCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    public function show(User $user): PublicUserResource
    {
        return new PublicUserResource($user);
    }

    public function update(Request $request): MeResource
    {
        $data = $request->validate([
            'full_name' => ['sometimes', 'required', 'string', 'max:100'],
            'study_program' => ['sometimes', 'nullable', 'string', 'max:100'],
            'cohort_year' => ['sometimes', 'nullable', 'integer', 'between:1990,'.(now()->year + 1)],
            'domicile' => ['sometimes', 'nullable', 'string', 'max:100'],
            'bio' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'interest_category' => ['sometimes', 'nullable', 'string', 'max:100'],
            'preferred_mode' => ['sometimes', 'nullable', Rule::enum(CollaborationMode::class)],
            'goal' => ['sometimes', 'nullable', Rule::enum(CollaborationGoal::class)],
            'open_to_collaborate' => ['sometimes', 'boolean'],
        ]);

        $user = $request->user();
        $user->update($data);

        return new MeResource($user->fresh());
    }

    /**
     * Tambah atau perbarui skill (upsert pada composite key user + skill).
     * Kirim skill_id untuk skill katalog, atau skill_name untuk skill custom (dibuat bila belum ada).
     */
    public function upsertSkill(Request $request, SkillCatalog $catalog): MeResource
    {
        if ($request->has('skill_name')) {
            $request->merge(['skill_name' => SkillCatalog::normalize((string) $request->input('skill_name'))]);
        }
        $data = $request->validate([
            'skill_id' => ['required_without:skill_name', 'nullable', 'integer', 'exists:skills,skill_id'],
            'skill_name' => ['required_without:skill_id', 'nullable', 'string', 'min:2', 'max:80'],
            'proficiency_level' => ['required', Rule::enum(ProficiencyLevel::class)],
        ]);

        $skillId = $data['skill_id'] ?? $catalog->findOrCreate($data['skill_name'])->skill_id;

        $request->user()->skills()->syncWithoutDetaching([
            $skillId => ['proficiency_level' => $data['proficiency_level']],
        ]);

        return new MeResource($request->user()->fresh());
    }

    public function removeSkill(Request $request, int $skillId): MeResource
    {
        $request->user()->skills()->detach($skillId);

        return new MeResource($request->user()->fresh());
    }

    public function storePortfolio(Request $request): JsonResponse
    {
        $request->user()->portfolios()->create($this->validatePortfolio($request));

        return (new MeResource($request->user()->fresh()))->response()->setStatusCode(201);
    }

    public function updatePortfolio(Request $request, Portfolio $portfolio): MeResource
    {
        abort_unless($portfolio->user_id === $request->user()->user_id, 403);
        $portfolio->update($this->validatePortfolio($request));

        return new MeResource($request->user()->fresh());
    }

    public function destroyPortfolio(Request $request, Portfolio $portfolio): MeResource
    {
        abort_unless($portfolio->user_id === $request->user()->user_id, 403);
        $portfolio->delete();

        return new MeResource($request->user()->fresh());
    }

    /** Ganti seluruh slot availability (asumsi #12). */
    public function replaceAvailability(Request $request): MeResource
    {
        $data = $request->validate([
            'slots' => ['present', 'array', 'max:21'],
            'slots.*.day_of_week' => ['required', 'integer', 'between:1,7'],
            'slots.*.start_time' => ['required', 'date_format:H:i'],
            'slots.*.end_time' => ['required', 'date_format:H:i', 'after:slots.*.start_time'],
        ]);

        $this->assertNoOverlap($data['slots']);

        $user = $request->user();
        DB::transaction(function () use ($user, $data) {
            $user->availability()->delete();
            foreach ($data['slots'] as $slot) {
                $user->availability()->create($slot);
            }
        });

        return new MeResource($user->fresh());
    }

    private function validatePortfolio(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:2000'],
            'project_url' => ['nullable', 'string', 'max:500', 'url:http,https'],
            'project_date' => ['nullable', 'date', 'before_or_equal:today'],
        ]);
    }

    private function assertNoOverlap(array $slots): void
    {
        $byDay = collect($slots)->groupBy('day_of_week');
        foreach ($byDay as $daySlots) {
            $sorted = $daySlots->sortBy('start_time')->values();
            for ($i = 1; $i < $sorted->count(); $i++) {
                if ($sorted[$i]['start_time'] < $sorted[$i - 1]['end_time']) {
                    throw ValidationException::withMessages(['slots' => 'Slot availability pada hari yang sama tidak boleh tumpang tindih.']);
                }
            }
        }
    }
}
