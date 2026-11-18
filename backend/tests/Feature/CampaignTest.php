<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Campaign;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CampaignTest extends TestCase
{
    use RefreshDatabase;

    private User $creator;

    private Skill $figma;

    private Skill $laravel;

    protected function setUp(): void
    {
        parent::setUp();
        $this->figma = Skill::create(['skill_name' => 'Figma', 'category' => 'Design']);
        $this->laravel = Skill::create(['skill_name' => 'Laravel', 'category' => 'Backend']);
        $this->creator = $this->completeUser('creator@student.pens.ac.id');
    }

    private function completeUser(string $email): User
    {
        $user = User::factory()->create(['email' => $email]);
        $user->skills()->attach($this->laravel->skill_id, ['proficiency_level' => 'Advanced']);
        $user->availability()->create(['day_of_week' => 6, 'start_time' => '09:00', 'end_time' => '12:00']);

        return $user;
    }

    private function payload(array $overrides = []): array
    {
        return array_replace([
            'title' => 'Tim Hackathon Smart Campus',
            'type' => 'Competition',
            'description' => 'Membangun aplikasi smart campus.',
            'expected_output' => 'Prototype',
            'registration_deadline' => now()->addDays(10)->toIso8601String(),
            'collaboration_start' => now()->addDays(12)->toDateString(),
            'collaboration_end' => now()->addDays(40)->toDateString(),
            'mode' => 'Hybrid',
            'location' => 'Surabaya',
            'commitment_hours_per_week' => 8,
            'meeting_slots' => [['day_of_week' => 6, 'start_time' => '09:00', 'end_time' => '12:00']],
            'roles' => [
                [
                    'role_name' => 'UI/UX Designer', 'slots_needed' => 1, 'screening_question' => 'Ceritakan proyek desainmu.',
                    'skills' => [['skill_id' => $this->figma->skill_id, 'minimum_proficiency' => 'Advanced', 'is_required' => true]],
                ],
                [
                    'role_name' => 'Backend Developer', 'slots_needed' => 2,
                    'skills' => [['skill_id' => $this->laravel->skill_id, 'minimum_proficiency' => 'Intermediate', 'is_required' => true]],
                ],
            ],
        ], $overrides);
    }

    private function createDraft(array $overrides = []): int
    {
        Sanctum::actingAs($this->creator);

        return $this->postJson('/api/campaigns', $this->payload($overrides))->assertCreated()->json('campaign_id');
    }

    // --- PRD 18: Create campaign ---

    public function test_campaign_is_saved_as_draft_with_roles_and_skills(): void
    {
        Sanctum::actingAs($this->creator);

        $this->postJson('/api/campaigns', $this->payload())
            ->assertCreated()
            ->assertJsonPath('status', 'Draft')
            ->assertJsonPath('is_owner', true)
            ->assertJsonCount(2, 'roles')
            ->assertJsonPath('roles.0.role_name', 'UI/UX Designer')
            ->assertJsonPath('roles.0.skills.0.skill_name', 'Figma')
            ->assertJsonPath('roles.0.skills.0.minimum_proficiency', 'Advanced')
            ->assertJsonPath('roles.1.remaining_slots', 2)
            ->assertJsonPath('meeting_slots.0.day_name', 'Sabtu');
    }

    public function test_campaign_requires_at_least_one_role(): void
    {
        Sanctum::actingAs($this->creator);

        $this->postJson('/api/campaigns', [...$this->payload(), 'roles' => []])
            ->assertUnprocessable()
            ->assertJsonPath('errors.roles.0', 'Tambahkan minimal satu role.');
    }

    public function test_campaign_requires_mandatory_fields(): void
    {
        Sanctum::actingAs($this->creator);

        $this->postJson('/api/campaigns', ['roles' => $this->payload()['roles']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'type', 'description', 'registration_deadline', 'mode']);
    }

    public function test_incomplete_profile_cannot_create_campaign(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/campaigns', $this->payload())->assertUnprocessable()->assertJsonValidationErrors('profile');
    }

    public function test_draft_is_hidden_from_discovery_and_other_users_until_published(): void
    {
        $id = $this->createDraft();

        $this->getJson('/api/campaigns')->assertOk()->assertJsonCount(0, 'data');

        Sanctum::actingAs($this->completeUser('lain@student.pens.ac.id'));
        $this->getJson("/api/campaigns/$id")->assertNotFound();

        Sanctum::actingAs($this->creator);
        $this->postJson("/api/campaigns/$id/publish")->assertOk()->assertJsonPath('status', 'Open');

        $this->getJson('/api/campaigns')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.campaign_id', $id);
    }

    public function test_publish_rejects_past_deadline(): void
    {
        $id = $this->createDraft();
        Campaign::find($id)->update(['registration_deadline' => now()->subDay()]);

        $this->postJson("/api/campaigns/$id/publish")->assertUnprocessable()->assertJsonValidationErrors('registration_deadline');
    }

    public function test_cannot_publish_twice(): void
    {
        $id = $this->createDraft();
        $this->postJson("/api/campaigns/$id/publish")->assertOk();
        $this->postJson("/api/campaigns/$id/publish")->assertUnprocessable();
    }

    // --- Authorization ---

    public function test_non_creator_cannot_edit_publish_or_add_roles(): void
    {
        $id = $this->createDraft();
        $this->postJson("/api/campaigns/$id/publish")->assertOk();

        Sanctum::actingAs($this->completeUser('lain@student.pens.ac.id'));
        $this->patchJson("/api/campaigns/$id", ['title' => 'Diretas'])->assertForbidden();
        $this->patchJson("/api/campaigns/$id/status", ['status' => 'Closed'])->assertForbidden();
        $this->postJson("/api/campaigns/$id/roles", ['role_name' => 'X', 'slots_needed' => 1])->assertForbidden();
        $this->assertSame('Tim Hackathon Smart Campus', Campaign::find($id)->title);
    }

    public function test_guest_cannot_create_campaign(): void
    {
        $this->postJson('/api/campaigns', $this->payload())->assertUnauthorized();
    }

    // --- Edit & role sync ---

    public function test_update_syncs_roles_and_meeting_slots(): void
    {
        $id = $this->createDraft();
        $roles = $this->getJson("/api/campaigns/$id")->json('roles');

        $this->patchJson("/api/campaigns/$id", [
            'title' => 'Judul baru',
            'meeting_slots' => [],
            'roles' => [
                [...$roles[0], 'slots_needed' => 3, 'skills' => [['skill_name' => 'Adobe XD', 'minimum_proficiency' => 'Beginner', 'is_required' => false]]],
                ['role_name' => 'Pitcher', 'slots_needed' => 1, 'skills' => []],
            ],
        ])->assertOk()
            ->assertJsonPath('title', 'Judul baru')
            ->assertJsonCount(0, 'meeting_slots')
            ->assertJsonCount(2, 'roles')
            ->assertJsonPath('roles.0.slots_needed', 3)
            ->assertJsonPath('roles.0.skills.0.skill_name', 'Adobe XD')
            ->assertJsonPath('roles.1.role_name', 'Pitcher');

        $this->assertDatabaseHas('skills', ['skill_name' => 'Adobe XD']);
    }

    public function test_role_with_applicants_cannot_be_removed_and_quota_cannot_drop_below_accepted(): void
    {
        $id = $this->createDraft();
        $this->postJson("/api/campaigns/$id/publish");
        $roles = $this->getJson("/api/campaigns/$id")->json('roles');
        $applicant = $this->completeUser('pelamar@student.pens.ac.id');
        Application::create(['role_id' => $roles[1]['role_id'], 'applicant_id' => $applicant->user_id, 'application_status' => 'Accepted']);
        $other = $this->completeUser('pelamar2@student.pens.ac.id');
        Application::create(['role_id' => $roles[1]['role_id'], 'applicant_id' => $other->user_id, 'application_status' => 'Accepted']);

        $this->patchJson("/api/campaigns/$id", ['roles' => [$roles[0]]])
            ->assertUnprocessable()->assertJsonValidationErrors('roles');

        $this->patchJson("/api/campaigns/$id", ['roles' => [$roles[0], [...$roles[1], 'slots_needed' => 1]]])
            ->assertUnprocessable()->assertJsonValidationErrors('roles.1.slots_needed');
    }

    public function test_duplicate_role_names_and_skills_are_rejected(): void
    {
        Sanctum::actingAs($this->creator);
        $payload = $this->payload();
        $payload['roles'][1]['role_name'] = 'ui/ux designer';
        $payload['roles'][0]['skills'][] = ['skill_name' => 'figma', 'minimum_proficiency' => 'Beginner', 'is_required' => false];
        $payload['roles'][0]['skills'][] = ['skill_name' => 'Figma', 'minimum_proficiency' => 'Beginner', 'is_required' => false];

        $this->postJson('/api/campaigns', $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['roles.1.role_name', 'roles.0.skills.2.skill_name']);
    }

    public function test_store_role_endpoint(): void
    {
        $id = $this->createDraft();

        $this->postJson("/api/campaigns/$id/roles", [
            'role_name' => 'Data Analyst', 'slots_needed' => 1,
            'skills' => [['skill_name' => 'Tableau', 'minimum_proficiency' => 'Intermediate', 'is_required' => true]],
        ])->assertCreated()->assertJsonPath('skills.0.skill_name', 'Tableau')->assertJsonPath('active_applications_count', 0);

        $this->postJson("/api/campaigns/$id/roles", ['role_name' => 'data analyst', 'slots_needed' => 1])->assertUnprocessable();
    }

    public function test_invalid_dates_are_rejected(): void
    {
        Sanctum::actingAs($this->creator);

        $this->postJson('/api/campaigns', $this->payload([
            'collaboration_start' => now()->addDays(20)->toDateString(),
            'collaboration_end' => now()->addDays(5)->toDateString(),
            'commitment_hours_per_week' => 0,
        ]))->assertUnprocessable()->assertJsonValidationErrors(['collaboration_end', 'commitment_hours_per_week']);
    }

    // --- Status ---

    public function test_deadline_passed_campaign_is_effectively_closed(): void
    {
        $id = $this->createDraft();
        $this->postJson("/api/campaigns/$id/publish");
        Campaign::find($id)->update(['registration_deadline' => now()->subHour()]);

        $this->getJson("/api/campaigns/$id")
            ->assertJsonPath('status', 'Open')
            ->assertJsonPath('effective_status', 'Closed')
            ->assertJsonPath('is_accepting_applications', false);
        $this->getJson('/api/campaigns')->assertJsonCount(0, 'data');
        $this->getJson('/api/campaigns?status=closed')->assertJsonCount(1, 'data');
    }

    public function test_manual_status_transitions(): void
    {
        $id = $this->createDraft();
        $this->patchJson("/api/campaigns/$id/status", ['status' => 'Closed'])->assertUnprocessable();
        $this->postJson("/api/campaigns/$id/publish");

        $this->patchJson("/api/campaigns/$id/status", ['status' => 'Closed'])->assertOk()->assertJsonPath('status', 'Closed');
        $this->patchJson("/api/campaigns/$id/status", ['status' => 'Open'])->assertOk()->assertJsonPath('status', 'Open');
        $this->patchJson("/api/campaigns/$id/status", ['status' => 'Completed'])->assertUnprocessable();
        $this->patchJson("/api/campaigns/$id/status", ['status' => 'Closed'])->assertOk();
        $this->patchJson("/api/campaigns/$id/status", ['status' => 'Completed'])->assertOk();
        $this->patchJson("/api/campaigns/$id", ['title' => 'Ubah'])->assertUnprocessable();
    }

    // --- Discovery filters ---

    public function test_discovery_filters(): void
    {
        $a = $this->createDraft();
        $this->postJson("/api/campaigns/$a/publish");
        $b = $this->createDraft([
            'title' => 'Study Group Struktur Data', 'type' => 'Study Group', 'mode' => 'Offline',
            'description' => 'Belajar linked list.',
            'registration_deadline' => now()->addDays(30)->toIso8601String(),
            'roles' => [['role_name' => 'Peer Learner', 'slots_needed' => 4, 'skills' => []], ['role_name' => 'Peer Mentor', 'slots_needed' => 1, 'skills' => []]],
        ]);
        $this->postJson("/api/campaigns/$b/publish");

        $ids = fn (string $qs) => collect($this->getJson("/api/campaigns$qs")->assertOk()->json('data'))->pluck('campaign_id')->all();

        $this->assertSame([$a, $b], $ids(''));
        $this->assertSame([$b, $a], $ids('?sort=newest'));
        $this->assertSame([$b], $ids('?q=struktur'));
        $this->assertSame([$b], $ids('?q=MENTOR'));
        $this->assertSame([$b], $ids('?type=Study%20Group'));
        $this->assertSame([$a], $ids('?mode=Hybrid'));
        $this->assertSame([$a], $ids('?skill_id='.$this->figma->skill_id));
        $this->assertSame([$a], $ids('?deadline_before='.now()->addDays(15)->toDateString()));
        $this->assertSame([], $ids('?q=100%25'));
        $this->getJson('/api/campaigns?status=bogus')->assertUnprocessable();
    }

    public function test_discovery_shows_remaining_slots(): void
    {
        $id = $this->createDraft();
        $this->postJson("/api/campaigns/$id/publish");
        $role = Campaign::find($id)->roles()->where('role_name', 'Backend Developer')->first();
        Application::create(['role_id' => $role->role_id, 'applicant_id' => $this->completeUser('x@student.pens.ac.id')->user_id, 'application_status' => 'Accepted']);

        $this->getJson('/api/campaigns')
            ->assertJsonPath('data.0.total_remaining_slots', 2)
            ->assertJsonPath('data.0.roles.1.remaining_slots', 1);
    }

    public function test_my_campaigns_includes_drafts(): void
    {
        $this->createDraft();

        $this->getJson('/api/me/campaigns')->assertOk()->assertJsonCount(1)->assertJsonPath('0.status', 'Draft')->assertJsonPath('0.is_owner', true);
    }
}
