<?php

namespace Tests\Feature;

use App\Models\AppNotification;
use App\Models\Application;
use App\Models\Campaign;
use App\Models\CampaignRole;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApplicationTest extends TestCase
{
    use RefreshDatabase;

    private User $creator;

    private User $applicant;

    private Skill $figma;

    private Campaign $campaign;

    private CampaignRole $role;

    protected function setUp(): void
    {
        parent::setUp();
        $this->figma = Skill::create(['skill_name' => 'Figma']);
        $this->creator = $this->completeUser('creator@student.pens.ac.id');
        $this->applicant = $this->completeUser('nadia@student.pens.ac.id');

        $this->campaign = Campaign::create([
            'creator_id' => $this->creator->user_id, 'title' => 'Tim Hackathon', 'type' => 'Competition', 'description' => 'x',
            'registration_deadline' => now()->addDays(5), 'mode' => 'Hybrid', 'status' => 'Open',
        ]);
        $this->campaign->meetingSlots()->create(['day_of_week' => 6, 'start_time' => '09:00', 'end_time' => '12:00']);
        $this->role = $this->campaign->roles()->create(['role_name' => 'UI/UX Designer', 'slots_needed' => 1, 'screening_question' => 'Ceritakan proyekmu.']);
        $this->role->skills()->attach($this->figma->skill_id, ['minimum_proficiency' => 'Intermediate', 'is_required' => true]);
    }

    private function completeUser(string $email, bool $withFigma = true): User
    {
        $user = User::factory()->create(['email' => $email, 'goal' => 'Competition', 'preferred_mode' => 'Hybrid']);
        if ($withFigma) {
            $user->skills()->attach($this->figma->skill_id, ['proficiency_level' => 'Advanced']);
        }
        $user->availability()->create(['day_of_week' => 6, 'start_time' => '08:00', 'end_time' => '13:00']);

        return $user;
    }

    private function apply(?CampaignRole $role = null, array $body = [])
    {
        return $this->postJson('/api/roles/'.($role ?? $this->role)->role_id.'/applications', array_replace([
            'cover_letter' => 'Saya sudah dua kali ikut hackathon sebagai desainer UI.',
            'screening_answer' => 'Redesign aplikasi perpustakaan kampus.',
        ], $body));
    }

    // --- PRD 18: Apply ---

    public function test_apply_creates_pending_application_with_score_and_explanation(): void
    {
        Sanctum::actingAs($this->applicant);

        $res = $this->apply()->assertCreated()
            ->assertJsonPath('status', 'Pending')
            ->assertJsonPath('role.role_name', 'UI/UX Designer')
            ->assertJsonPath('campaign.title', 'Tim Hackathon');

        $score = $res->json('match_score');
        $this->assertGreaterThanOrEqual(0, $score);
        $this->assertLessThanOrEqual(100, $score);
        $this->assertGreaterThanOrEqual(2, count($res->json('match_explanation.reasons')));

        $stored = Application::sole();
        $this->assertSame('Pending', $stored->application_status->value);
        $this->assertEquals($score, $stored->match_score);
        $this->assertSame($score, $stored->match_explanation['score']);
        $this->assertSame(1, AppNotification::where('user_id', $this->creator->user_id)->where('type', 'application_received')->count());
    }

    public function test_duplicate_application_to_same_role_is_rejected(): void
    {
        Sanctum::actingAs($this->applicant);
        $this->apply()->assertCreated();

        $this->apply()->assertUnprocessable()->assertJsonPath('errors.application.0', 'Anda sudah pernah melamar role ini.');
        $this->assertSame(1, Application::count());
    }

    public function test_cannot_apply_to_closed_or_past_deadline_campaign(): void
    {
        Sanctum::actingAs($this->applicant);
        $this->campaign->update(['registration_deadline' => now()->subHour()]);

        $this->apply()->assertUnprocessable()->assertJsonPath('errors.application.0', 'Pendaftaran campaign ini sudah ditutup.');

        $this->campaign->update(['registration_deadline' => now()->addDays(3), 'status' => 'Closed']);
        $this->apply()->assertUnprocessable();
        $this->assertSame(0, Application::count());
    }

    public function test_cannot_apply_to_full_role(): void
    {
        $other = $this->completeUser('lain@student.pens.ac.id');
        Application::create(['role_id' => $this->role->role_id, 'applicant_id' => $other->user_id, 'application_status' => 'Accepted']);
        Sanctum::actingAs($this->applicant);

        $this->apply()->assertUnprocessable()->assertJsonPath('errors.application.0', 'Semua slot role ini sudah terisi.');
    }

    public function test_creator_cannot_apply_to_own_campaign(): void
    {
        Sanctum::actingAs($this->creator);

        $this->apply()->assertUnprocessable()->assertJsonPath('errors.application.0', 'Anda adalah creator campaign ini.');
    }

    public function test_strict_role_rejects_applicant_without_required_skills(): void
    {
        $this->role->update(['strict_required_skills' => true]);
        $noFigma = $this->completeUser('tanpa@student.pens.ac.id', withFigma: false);
        $noFigma->skills()->attach(Skill::create(['skill_name' => 'Excel'])->skill_id, ['proficiency_level' => 'Advanced']);
        Sanctum::actingAs($noFigma);

        $this->apply()->assertUnprocessable()->assertJsonPath('errors.application.0', 'Role ini mewajibkan semua skill wajib terpenuhi.');
    }

    public function test_incomplete_profile_cannot_apply(): void
    {
        Sanctum::actingAs(User::factory()->create(['study_program' => null]));

        $this->apply()->assertUnprocessable()->assertJsonFragment(['Lengkapi profil minimum (prodi, angkatan, skill, dan availability) sebelum melamar.']);
    }

    public function test_cover_letter_and_screening_answer_are_validated(): void
    {
        Sanctum::actingAs($this->applicant);

        $this->apply(body: ['cover_letter' => 'pendek', 'screening_answer' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['cover_letter', 'screening_answer']);
        $this->apply(body: ['cover_letter' => str_repeat('a', 501)])->assertJsonValidationErrors('cover_letter');
    }

    public function test_draft_campaign_role_is_not_found_for_applicant_and_guest_gets_401(): void
    {
        $this->apply()->assertUnauthorized();

        $this->campaign->update(['status' => 'Draft']);
        Sanctum::actingAs($this->applicant);
        $this->apply()->assertNotFound();
    }

    // --- Withdraw dan tracker ---

    public function test_applicant_can_withdraw_active_application_only(): void
    {
        Sanctum::actingAs($this->applicant);
        $id = $this->apply()->json('application_id');

        $this->patchJson("/api/applications/{$id}/withdraw")->assertOk()->assertJsonPath('status', 'Withdrawn');
        $this->patchJson("/api/applications/{$id}/withdraw")->assertUnprocessable();
    }

    public function test_other_user_cannot_withdraw_application(): void
    {
        Sanctum::actingAs($this->applicant);
        $id = $this->apply()->json('application_id');

        Sanctum::actingAs($this->creator);
        $this->patchJson("/api/applications/{$id}/withdraw")->assertForbidden();
    }

    public function test_accepted_application_cannot_be_withdrawn(): void
    {
        $app = Application::create(['role_id' => $this->role->role_id, 'applicant_id' => $this->applicant->user_id, 'application_status' => 'Accepted']);
        Sanctum::actingAs($this->applicant);

        $this->patchJson("/api/applications/{$app->application_id}/withdraw")->assertUnprocessable();
    }

    public function test_my_applications_lists_only_own_applications(): void
    {
        $other = $this->completeUser('lain@student.pens.ac.id');
        Application::create(['role_id' => $this->role->role_id, 'applicant_id' => $other->user_id]);
        Sanctum::actingAs($this->applicant);
        $this->apply()->assertCreated();

        $this->getJson('/api/me/applications')->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.campaign.campaign_id', $this->campaign->campaign_id)
            ->assertJsonPath('0.status', 'Pending');
    }

    // --- Preview skor dan rekomendasi ---

    public function test_match_preview_returns_score_and_blockers_per_role(): void
    {
        Sanctum::actingAs($this->applicant);

        $this->getJson("/api/campaigns/{$this->campaign->campaign_id}/match")->assertOk()
            ->assertJsonPath('roles.0.role_id', $this->role->role_id)
            ->assertJsonPath('roles.0.can_apply', true)
            ->assertJsonPath('roles.0.my_application', null)
            ->assertJsonPath('roles.0.match.score', 98); // kelengkapan 60% (tanpa bio, minat, portofolio) = 3 dari 5 poin

        $this->apply()->assertCreated();
        $this->getJson("/api/campaigns/{$this->campaign->campaign_id}/match")
            ->assertJsonPath('roles.0.can_apply', false)
            ->assertJsonPath('roles.0.blockers.0.code', 'already_applied')
            ->assertJsonPath('roles.0.my_application.status', 'Pending');
    }

    public function test_recommendations_exclude_own_applied_full_and_strict_roles(): void
    {
        $makeCampaign = function (string $title, array $attrs = []) {
            $c = Campaign::create(array_replace([
                'creator_id' => $this->creator->user_id, 'title' => $title, 'type' => 'Competition', 'description' => 'x',
                'registration_deadline' => now()->addDays(5), 'mode' => 'Hybrid', 'status' => 'Open',
            ], $attrs));

            return $c->roles()->create(['role_name' => 'Role '.$title, 'slots_needed' => 1]);
        };
        $low = $makeCampaign('Cocok sebagian', ['mode' => 'Online', 'type' => 'Study Group']);
        $makeCampaign('Draft', ['status' => 'Draft']);
        $makeCampaign('Lewat', ['registration_deadline' => now()->subDay()]);
        $strict = $makeCampaign('Strict');
        $strict->update(['strict_required_skills' => true]);
        $strict->skills()->attach(Skill::create(['skill_name' => 'Rust'])->skill_id, ['minimum_proficiency' => 'Beginner', 'is_required' => true]);
        $own = Campaign::create([
            'creator_id' => $this->applicant->user_id, 'title' => 'Milik sendiri', 'type' => 'Competition', 'description' => 'x',
            'registration_deadline' => now()->addDays(5), 'mode' => 'Hybrid', 'status' => 'Open',
        ]);
        $own->roles()->create(['role_name' => 'X', 'slots_needed' => 1]);

        Sanctum::actingAs($this->applicant);
        $res = $this->getJson('/api/me/recommendations')->assertOk();
        $titles = array_column(array_column($res->json(), 'campaign'), 'title');
        $this->assertSame(['Tim Hackathon', 'Cocok sebagian'], $titles);
        $this->assertGreaterThan($res->json('1.match.score'), $res->json('0.match.score'));

        $this->apply()->assertCreated();
        $titles = array_column(array_column($this->getJson('/api/me/recommendations')->json(), 'campaign'), 'title');
        $this->assertSame(['Cocok sebagian'], $titles);
        $this->assertNotNull($low);
    }

    // --- Skor di daftar Jelajahi ---

    public function test_discovery_includes_my_match_and_sorts_by_score(): void
    {
        $make = function (int $creatorId, string $title, int $days) {
            $c = Campaign::create([
                'creator_id' => $creatorId, 'title' => $title, 'type' => 'Study Group', 'description' => 'x',
                'registration_deadline' => now()->addDays($days), 'mode' => 'Online', 'status' => 'Open',
            ]);
            $c->roles()->create(['role_name' => 'Role '.$title, 'slots_needed' => 1]);
        };
        $make($this->creator->user_id, 'Cocok sebagian', 1); // deadline paling dekat, skor lebih rendah
        $make($this->applicant->user_id, 'Milik sendiri', 1);

        // Tamu: tanpa skor, dan sort=match memakai urutan deadline.
        $guest = $this->getJson('/api/campaigns?sort=match')->assertOk()->assertJsonPath('data.0.my_match', null);
        $this->assertSame('Tim Hackathon', $guest->json('data.2.title'));

        Sanctum::actingAs($this->applicant);
        $res = $this->getJson('/api/campaigns?sort=match')->assertOk()->assertJsonPath('meta.total', 3);
        $this->assertSame(['Tim Hackathon', 'Cocok sebagian', 'Milik sendiri'], array_column($res->json('data'), 'title'));
        $res->assertJsonPath('data.0.my_match.role_id', $this->role->role_id)
            ->assertJsonPath('data.0.my_match.score', 98)
            ->assertJsonPath('data.0.my_match.application_status', null)
            ->assertJsonPath('data.0.my_match.reasons.0.component', 'skill')
            ->assertJsonPath('data.2.my_match', null);

        // Urutan lain tetap membawa skor.
        $this->getJson('/api/campaigns')->assertJsonPath('data.2.my_match.score', 98);
    }

    public function test_discovery_my_match_follows_applied_role_and_skips_full_and_withdrawn(): void
    {
        $other = $this->campaign->roles()->create(['role_name' => 'Role lain', 'slots_needed' => 1]);
        $strict = $this->campaign->roles()->create(['role_name' => 'Role strict', 'slots_needed' => 1, 'strict_required_skills' => true]);
        $strict->skills()->attach(Skill::create(['skill_name' => 'Rust'])->skill_id, ['minimum_proficiency' => 'Beginner', 'is_required' => true]);
        Sanctum::actingAs($this->applicant);
        $match = fn () => $this->getJson('/api/campaigns?sort=match')->assertOk()->json('data.0.my_match');

        $app = Application::create(['role_id' => $this->role->role_id, 'applicant_id' => $this->applicant->user_id]);
        $this->assertSame([$this->role->role_id, 'Pending'], [$match()['role_id'], $match()['application_status']]);

        $app->update(['application_status' => 'Withdrawn']);
        $this->assertSame([$other->role_id, null], [$match()['role_id'], $match()['application_status']]);

        Application::create(['role_id' => $other->role_id, 'applicant_id' => $this->completeUser('penuh@student.pens.ac.id')->user_id, 'application_status' => 'Accepted']);
        $this->assertSame($strict->role_id, $match()['role_id']);
    }

    public function test_sort_by_match_is_paginated(): void
    {
        for ($i = 0; $i < 13; $i++) {
            $c = Campaign::create([
                'creator_id' => $this->creator->user_id, 'title' => "C$i", 'type' => 'Study Group', 'description' => 'x',
                'registration_deadline' => now()->addDays(5), 'mode' => 'Online', 'status' => 'Open',
            ]);
            $c->roles()->create(['role_name' => 'R', 'slots_needed' => 1]);
        }
        Sanctum::actingAs($this->applicant);

        $this->getJson('/api/campaigns?sort=match')->assertJsonCount(12, 'data')->assertJsonPath('meta.last_page', 2)->assertJsonPath('data.0.title', 'Tim Hackathon');
        $this->getJson('/api/campaigns?sort=match&page=2')->assertJsonCount(2, 'data')->assertJsonPath('meta.current_page', 2);
    }
}
