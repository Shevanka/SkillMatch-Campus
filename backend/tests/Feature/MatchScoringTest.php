<?php

namespace Tests\Feature;

use App\Models\Campaign;
use App\Models\CampaignRole;
use App\Models\Skill;
use App\Models\User;
use App\Services\MatchScoringService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Rumus PRD 7.2–7.3 per komponen dan output penjelasan PRD 7.5. */
class MatchScoringTest extends TestCase
{
    use RefreshDatabase;

    private MatchScoringService $service;

    private Skill $figma;

    private Skill $react;

    private Skill $canva;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = app(MatchScoringService::class);
        $this->figma = Skill::create(['skill_name' => 'Figma']);
        $this->react = Skill::create(['skill_name' => 'React']);
        $this->canva = Skill::create(['skill_name' => 'Canva']);
    }

    private function role(array $campaign = [], array $skills = [], array $slots = [], bool $strict = false): CampaignRole
    {
        $creator = User::factory()->create();
        $c = Campaign::create(array_replace([
            'creator_id' => $creator->user_id, 'title' => 'Tim Lomba', 'type' => 'Competition', 'description' => 'x',
            'registration_deadline' => now()->addDays(5), 'mode' => 'Hybrid', 'status' => 'Open',
        ], $campaign));
        foreach ($slots as [$day, $start, $end]) {
            $c->meetingSlots()->create(['day_of_week' => $day, 'start_time' => $start, 'end_time' => $end]);
        }
        $role = $c->roles()->create(['role_name' => 'Designer', 'slots_needed' => 2, 'strict_required_skills' => $strict]);
        foreach ($skills as [$skill, $min, $required]) {
            $role->skills()->attach($skill->skill_id, ['minimum_proficiency' => $min, 'is_required' => $required]);
        }

        return $role->fresh();
    }

    private function user(array $attrs = [], array $skills = [], array $availability = []): User
    {
        $user = User::factory()->create(array_replace(['goal' => 'Competition', 'preferred_mode' => 'Hybrid'], $attrs));
        foreach ($skills as [$skill, $level]) {
            $user->skills()->attach($skill->skill_id, ['proficiency_level' => $level]);
        }
        foreach ($availability as [$day, $start, $end]) {
            $user->availability()->create(['day_of_week' => $day, 'start_time' => $start, 'end_time' => $end]);
        }

        return $user->fresh();
    }

    private function part(array $match, string $key): float
    {
        return $match['components'][$key]['value'];
    }

    public function test_skill_match_is_80_percent_required_and_20_percent_optional(): void
    {
        $role = $this->role(skills: [
            [$this->figma, 'Intermediate', true],
            [$this->react, 'Intermediate', true],
            [$this->canva, 'Beginner', false],
        ]);
        $user = $this->user(skills: [[$this->figma, 'Advanced'], [$this->canva, 'Beginner']]);

        $match = $this->service->score($user, $role);

        // 0.8 * 1/2 + 0.2 * 1/1
        $this->assertEqualsWithDelta(0.6, $this->part($match, 'skill'), 0.0001);
        $this->assertContains('1 dari 2 skill wajib terpenuhi (belum: React)', array_column($match['reasons'], 'text'));
    }

    public function test_skill_match_uses_required_only_when_no_optional_skills(): void
    {
        $role = $this->role(skills: [[$this->figma, 'Beginner', true]]);
        $match = $this->service->score($this->user(skills: [[$this->figma, 'Beginner']]), $role);

        $this->assertSame(1.0, $this->part($match, 'skill'));
    }

    public function test_proficiency_fit_is_1_half_or_zero_and_averaged(): void
    {
        $role = $this->role(skills: [
            [$this->figma, 'Advanced', true],     // punya Advanced -> 1
            [$this->react, 'Advanced', true],     // punya Intermediate -> 0.5
            [$this->canva, 'Advanced', true],     // punya Beginner -> 0
        ]);
        $user = $this->user(skills: [[$this->figma, 'Advanced'], [$this->react, 'Intermediate'], [$this->canva, 'Beginner']]);

        $match = $this->service->score($user, $role);

        $this->assertEqualsWithDelta(1.5 / 3, $this->part($match, 'proficiency'), 0.0001);
        $texts = array_column($match['reasons'], 'text');
        $this->assertContains('Figma Advanced memenuhi minimum Advanced', $texts);
        $this->assertContains('React Intermediate, satu level di bawah minimum Advanced', $texts);
    }

    public function test_missing_skill_counts_as_zero_proficiency(): void
    {
        $role = $this->role(skills: [[$this->figma, 'Beginner', true], [$this->react, 'Beginner', true]]);
        $match = $this->service->score($this->user(skills: [[$this->figma, 'Beginner']]), $role);

        $this->assertSame(0.5, $this->part($match, 'proficiency'));
    }

    public function test_schedule_counts_slots_fully_covered_by_availability(): void
    {
        $role = $this->role(slots: [[6, '09:00', '12:00'], [3, '19:00', '21:00']]);
        // Sabtu tercakup lewat dua rentang yang bersambung; Rabu hanya sebagian.
        $user = $this->user(availability: [[6, '08:00', '10:00'], [6, '10:00', '13:00'], [3, '19:00', '20:00']]);

        $match = $this->service->score($user, $role);

        $this->assertSame(0.5, $this->part($match, 'schedule'));
        $texts = array_column($match['reasons'], 'text');
        $this->assertContains('Tersedia Sabtu 09.00–12.00', $texts);
        $this->assertContains('Belum tersedia Rabu 19.00–21.00', $texts);
    }

    public function test_schedule_is_full_when_campaign_has_no_meeting_slots(): void
    {
        $match = $this->service->score($this->user(), $this->role());

        $this->assertSame(1.0, $this->part($match, 'schedule'));
        $this->assertContains('Jadwal fleksibel, disepakati bersama tim', array_column($match['reasons'], 'text'));
    }

    public function test_goal_exact_adjacent_and_unrelated(): void
    {
        $role = $this->role(['type' => 'Competition']);

        $this->assertSame(1.0, $this->part($this->service->score($this->user(['goal' => 'Competition']), $role), 'goal'));
        $this->assertSame(0.5, $this->part($this->service->score($this->user(['goal' => 'Project']), $role), 'goal'));
        $this->assertSame(0.0, $this->part($this->service->score($this->user(['goal' => 'Study']), $role), 'goal'));
        $this->assertSame(0.0, $this->part($this->service->score($this->user(['goal' => null]), $role), 'goal'));
    }

    public function test_mode_exact_hybrid_compatible_and_incompatible(): void
    {
        $online = $this->role(['mode' => 'Online']);

        $this->assertSame(1.0, $this->part($this->service->score($this->user(['preferred_mode' => 'Online']), $online), 'mode'));
        $this->assertSame(0.5, $this->part($this->service->score($this->user(['preferred_mode' => 'Hybrid']), $online), 'mode'));
        $this->assertSame(0.0, $this->part($this->service->score($this->user(['preferred_mode' => 'Offline']), $online), 'mode'));
        $this->assertSame(0.0, $this->part($this->service->score($this->user(['preferred_mode' => null]), $online), 'mode'));
    }

    public function test_perfect_candidate_scores_100_and_empty_profile_stays_within_bounds(): void
    {
        $role = $this->role(skills: [[$this->figma, 'Intermediate', true]], slots: [[6, '09:00', '12:00']]);
        $perfect = $this->user(
            ['bio' => 'Bio', 'study_program' => 'TI', 'cohort_year' => 2023, 'interest_category' => 'Design'],
            [[$this->figma, 'Advanced']],
            [[6, '08:00', '12:00']],
        );
        $perfect->portfolios()->create(['title' => 'Proyek']);

        $this->assertSame(100.0, $this->service->score($perfect->fresh(), $role)['score']);

        $empty = $this->user(['goal' => null, 'preferred_mode' => null, 'bio' => null, 'study_program' => null, 'cohort_year' => null, 'interest_category' => null]);
        $match = $this->service->score($empty, $role);
        $this->assertGreaterThanOrEqual(0, $match['score']);
        $this->assertLessThanOrEqual(100, $match['score']);
        $this->assertSame(0.0, $match['score']);
    }

    public function test_weights_follow_prd_formula(): void
    {
        $this->assertSame(100, array_sum(array_column(MatchScoringService::WEIGHTS, 1)));
        $this->assertSame([35, 20, 20, 10, 10, 5], array_column(MatchScoringService::WEIGHTS, 1));
    }

    public function test_explanation_has_at_least_two_reasons_and_flags_strict(): void
    {
        $role = $this->role(skills: [[$this->figma, 'Beginner', true]], strict: true);
        $match = $this->service->score($this->user(), $role);

        $this->assertGreaterThanOrEqual(2, count($match['reasons']));
        $this->assertTrue($match['strict_unmet']);
        foreach ($match['reasons'] as $reason) {
            $this->assertContains($reason['status'], ['ok', 'partial', 'missing']);
            $this->assertArrayHasKey($reason['component'], MatchScoringService::WEIGHTS);
        }
    }
}
