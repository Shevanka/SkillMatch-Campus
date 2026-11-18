<?php

namespace Tests\Feature;

use App\Models\Portfolio;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create(['study_program' => null, 'cohort_year' => null, 'preferred_mode' => null, 'goal' => null]);
        Sanctum::actingAs($this->user);
    }

    public function test_new_profile_is_not_minimum_complete(): void
    {
        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('completeness.is_minimum_complete', false)
            ->assertJsonPath('completeness.percentage', 0);
    }

    public function test_complete_profile_flow_reaches_100_percent(): void
    {
        $skill = Skill::create(['skill_name' => 'Figma', 'category' => 'Design']);

        $this->patchJson('/api/me/profile', [
            'study_program' => 'Teknik Informatika', 'cohort_year' => 2024, 'bio' => 'Halo',
            'interest_category' => 'Design', 'preferred_mode' => 'Hybrid', 'goal' => 'Competition',
        ])->assertOk();
        $this->postJson('/api/me/skills', ['skill_id' => $skill->skill_id, 'proficiency_level' => 'Advanced'])
            ->assertOk()->assertJsonPath('skills.0.proficiency_level', 'Advanced');
        $this->patchJson('/api/me/availability', ['slots' => [['day_of_week' => 6, 'start_time' => '09:00', 'end_time' => '12:00']]])
            ->assertOk();
        $this->postJson('/api/me/portfolios', ['title' => 'Redesign', 'project_url' => 'https://figma.com/x'])
            ->assertCreated()
            ->assertJsonPath('completeness.percentage', 100)
            ->assertJsonPath('completeness.is_minimum_complete', true);
    }

    public function test_skill_upsert_updates_level_without_duplicate(): void
    {
        $skill = Skill::create(['skill_name' => 'Laravel']);
        $this->postJson('/api/me/skills', ['skill_id' => $skill->skill_id, 'proficiency_level' => 'Beginner'])->assertOk();
        $this->postJson('/api/me/skills', ['skill_id' => $skill->skill_id, 'proficiency_level' => 'Advanced'])
            ->assertOk()->assertJsonCount(1, 'skills')->assertJsonPath('skills.0.proficiency_level', 'Advanced');

        $this->deleteJson("/api/me/skills/{$skill->skill_id}")->assertOk()->assertJsonCount(0, 'skills');
    }

    public function test_custom_skill_is_added_to_catalog(): void
    {
        $this->postJson('/api/me/skills', ['skill_name' => '  Unity   Game Dev ', 'proficiency_level' => 'Intermediate'])
            ->assertOk()
            ->assertJsonPath('skills.0.skill_name', 'Unity Game Dev')
            ->assertJsonPath('skills.0.category', 'Lainnya');

        $this->assertDatabaseHas('skills', ['skill_name' => 'Unity Game Dev']);
        $this->getJson('/api/skills')->assertJsonFragment(['skill_name' => 'Unity Game Dev']);
    }

    public function test_custom_skill_name_reuses_existing_skill_case_insensitively(): void
    {
        $figma = Skill::create(['skill_name' => 'Figma', 'category' => 'Design']);

        $this->postJson('/api/me/skills', ['skill_name' => 'figma', 'proficiency_level' => 'Advanced'])
            ->assertOk()
            ->assertJsonPath('skills.0.skill_id', $figma->skill_id)
            ->assertJsonPath('skills.0.skill_name', 'Figma');

        $this->assertSame(1, Skill::count());
    }

    public function test_skill_requires_id_or_name(): void
    {
        $this->postJson('/api/me/skills', ['proficiency_level' => 'Advanced'])
            ->assertUnprocessable()->assertJsonValidationErrors(['skill_id', 'skill_name']);
        $this->postJson('/api/me/skills', ['skill_name' => ' ', 'proficiency_level' => 'Advanced'])
            ->assertUnprocessable();
    }

    public function test_database_rejects_case_insensitive_duplicate_skill(): void
    {
        Skill::create(['skill_name' => 'Figma']);

        $this->expectException(\Illuminate\Database\QueryException::class);
        Skill::create(['skill_name' => 'FIGMA']);
    }

    public function test_invalid_enum_values_are_rejected(): void
    {
        $skill = Skill::create(['skill_name' => 'Laravel']);
        $this->postJson('/api/me/skills', ['skill_id' => $skill->skill_id, 'proficiency_level' => 'Expert'])
            ->assertUnprocessable()->assertJsonValidationErrors('proficiency_level');
        $this->patchJson('/api/me/profile', ['preferred_mode' => 'Remote'])
            ->assertUnprocessable()->assertJsonValidationErrors('preferred_mode');
    }

    public function test_availability_validation(): void
    {
        $this->patchJson('/api/me/availability', ['slots' => [['day_of_week' => 8, 'start_time' => '09:00', 'end_time' => '12:00']]])
            ->assertUnprocessable()->assertJsonValidationErrors('slots.0.day_of_week');
        $this->patchJson('/api/me/availability', ['slots' => [['day_of_week' => 1, 'start_time' => '12:00', 'end_time' => '09:00']]])
            ->assertUnprocessable()->assertJsonValidationErrors('slots.0.end_time');
        $this->patchJson('/api/me/availability', ['slots' => [
            ['day_of_week' => 1, 'start_time' => '09:00', 'end_time' => '12:00'],
            ['day_of_week' => 1, 'start_time' => '11:00', 'end_time' => '13:00'],
        ]])->assertUnprocessable()->assertJsonValidationErrors('slots');
    }

    public function test_availability_is_replaced_not_appended(): void
    {
        $this->patchJson('/api/me/availability', ['slots' => [['day_of_week' => 1, 'start_time' => '09:00', 'end_time' => '12:00']]]);
        $this->patchJson('/api/me/availability', ['slots' => [
            ['day_of_week' => 3, 'start_time' => '19:00', 'end_time' => '21:00'],
            ['day_of_week' => 6, 'start_time' => '08:00', 'end_time' => '10:00'],
        ]])->assertOk()->assertJsonCount(2, 'availability')->assertJsonPath('availability.0.day_of_week', 3);
    }

    public function test_portfolio_url_must_be_http(): void
    {
        $this->postJson('/api/me/portfolios', ['title' => 'X', 'project_url' => 'javascript:alert(1)'])
            ->assertUnprocessable()->assertJsonValidationErrors('project_url');
    }

    public function test_cannot_modify_other_users_portfolio(): void
    {
        $other = User::factory()->create();
        $portfolio = Portfolio::create(['user_id' => $other->user_id, 'title' => 'Milik orang lain']);

        $this->patchJson("/api/me/portfolios/{$portfolio->portfolio_id}", ['title' => 'Diretas'])->assertForbidden();
        $this->deleteJson("/api/me/portfolios/{$portfolio->portfolio_id}")->assertForbidden();
        $this->assertSame('Milik orang lain', $portfolio->fresh()->title);
    }

    public function test_public_profile_hides_email_and_exact_schedule(): void
    {
        $other = User::factory()->create(['email' => 'rahasia@student.pens.ac.id']);
        $other->availability()->create(['day_of_week' => 6, 'start_time' => '09:00', 'end_time' => '12:00']);

        $res = $this->getJson("/api/users/{$other->user_id}")->assertOk();

        $res->assertJsonMissingPath('email')
            ->assertJsonMissingPath('availability')
            ->assertJsonPath('availability_summary.0.day_name', 'Sabtu')
            ->assertJsonPath('availability_summary.0.periods', ['Pagi', 'Siang']);
        $this->assertStringNotContainsString('rahasia@', $res->getContent());
        $this->assertStringNotContainsString('09:00', $res->getContent());
    }

    public function test_unknown_user_returns_404_message(): void
    {
        $this->getJson('/api/users/999999')->assertNotFound()->assertJsonPath('message', 'Data tidak ditemukan.');
    }
}
