<?php

namespace Tests\Feature;

use App\Models\AppNotification;
use App\Models\Application;
use App\Models\Campaign;
use App\Models\CampaignRole;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    private User $creator;

    private Campaign $campaign;

    private CampaignRole $designer;

    private CampaignRole $backend;

    protected function setUp(): void
    {
        parent::setUp();
        $this->creator = User::factory()->create();
        $this->campaign = Campaign::create([
            'creator_id' => $this->creator->user_id, 'title' => 'Tim Hackathon', 'type' => 'Competition', 'description' => 'x',
            'registration_deadline' => now()->addDays(5), 'mode' => 'Hybrid', 'status' => 'Open',
        ]);
        $this->designer = $this->campaign->roles()->create(['role_name' => 'UI/UX Designer', 'slots_needed' => 1]);
        $this->backend = $this->campaign->roles()->create(['role_name' => 'Backend Developer', 'slots_needed' => 2]);
    }

    private function application(CampaignRole $role, array $attrs = []): Application
    {
        return Application::create(array_replace([
            'role_id' => $role->role_id,
            'applicant_id' => User::factory()->create()->user_id,
            'cover_letter' => 'Motivasi saya cukup panjang.',
            'match_score' => 50,
        ], $attrs));
    }

    // --- Dasbor pelamar ---

    public function test_creator_sees_applicants_per_role_sorted_by_score(): void
    {
        $this->application($this->backend, ['match_score' => 40]);
        $best = $this->application($this->backend, ['match_score' => 91.5]);
        $this->application($this->backend, ['match_score' => null]);
        Sanctum::actingAs($this->creator);

        $res = $this->getJson("/api/campaigns/{$this->campaign->campaign_id}/applications")->assertOk();

        $this->assertSame([$this->designer->role_id, $this->backend->role_id], array_column($res->json('roles'), 'role_id'));
        $this->assertEquals([91.5, 40, null], array_column($res->json('roles.1.applications'), 'match_score'));
        $this->assertSame($best->application_id, $res->json('roles.1.applications.0.application_id'));
        $this->assertArrayNotHasKey('email', $res->json('roles.1.applications.0.applicant'));
    }

    public function test_non_creator_cannot_see_applicants_or_decide(): void
    {
        $app = $this->application($this->designer);
        Sanctum::actingAs(User::factory()->create());

        $this->getJson("/api/campaigns/{$this->campaign->campaign_id}/applications")->assertForbidden();
        $this->patchJson("/api/applications/{$app->application_id}/review")->assertForbidden();
        $this->patchJson("/api/applications/{$app->application_id}/accept")->assertForbidden();
        $this->patchJson("/api/applications/{$app->application_id}/reject")->assertForbidden();
        $this->assertSame('Pending', $app->fresh()->application_status->value);
    }

    // --- PRD 18: Review ---

    public function test_review_marks_reviewed_and_notifies_applicant(): void
    {
        $app = $this->application($this->designer);
        Sanctum::actingAs($this->creator);

        $this->patchJson("/api/applications/{$app->application_id}/review")->assertOk()->assertJsonPath('status', 'Reviewed');

        $this->assertSame('Reviewed', $app->fresh()->application_status->value);
        $this->assertSame(1, AppNotification::where('user_id', $app->applicant_id)->where('type', 'application_reviewed')->count());
        $this->patchJson("/api/applications/{$app->application_id}/review")->assertUnprocessable();
    }

    // --- PRD 18: Accept ---

    public function test_accept_adds_member_creates_team_and_grants_workspace(): void
    {
        $app = $this->application($this->backend, ['application_status' => 'Reviewed']);
        Sanctum::actingAs($this->creator);

        $this->patchJson("/api/applications/{$app->application_id}/accept")->assertOk()->assertJsonPath('status', 'Accepted');

        $team = Team::sole();
        $this->assertSame('Tim Hackathon', $team->team_name);
        $this->assertTrue($team->hasMember($this->creator->user_id));
        $this->assertTrue($team->hasMember($app->applicant_id));
        $this->assertSame($this->backend->role_id, TeamMember::where('user_id', $app->applicant_id)->value('role_id'));
        $this->assertSame(1, AppNotification::where('user_id', $app->applicant_id)->where('type', 'application_accepted')->count());
        $this->assertSame('Open', $this->campaign->fresh()->status->value, 'Masih ada slot kosong, campaign tetap Open');

        Sanctum::actingAs($app->applicant);
        $this->getJson("/api/campaigns/{$this->campaign->campaign_id}/team")->assertOk()
            ->assertJsonCount(2, 'members')
            ->assertJsonPath('members.0.is_creator', true)
            ->assertJsonPath('members.1.role_name', 'Backend Developer')
            ->assertJsonPath('can_edit', false);
        $this->getJson("/api/campaigns/{$this->campaign->campaign_id}")->assertJsonPath('is_team_member', true);
    }

    public function test_accept_is_refused_when_role_is_full(): void
    {
        $first = $this->application($this->designer);
        $second = $this->application($this->designer);
        Sanctum::actingAs($this->creator);

        $this->patchJson("/api/applications/{$first->application_id}/accept")->assertOk();
        $this->patchJson("/api/applications/{$second->application_id}/accept")
            ->assertUnprocessable()
            ->assertJsonPath('errors.application.0', 'Semua slot UI/UX Designer sudah terisi.');

        $this->assertSame(1, Application::where('role_id', $this->designer->role_id)->where('application_status', 'Accepted')->count());
        $this->assertSame('Pending', $second->fresh()->application_status->value);
    }

    public function test_campaign_moves_to_in_progress_when_all_roles_are_filled(): void
    {
        $apps = [$this->application($this->designer), $this->application($this->backend), $this->application($this->backend)];
        Sanctum::actingAs($this->creator);

        foreach ($apps as $i => $app) {
            $this->patchJson("/api/applications/{$app->application_id}/accept")->assertOk();
            $expected = $i < 2 ? 'Open' : 'In Progress';
            $this->assertSame($expected, $this->campaign->fresh()->status->value);
        }
        $this->assertSame(4, TeamMember::count());
    }

    public function test_cannot_accept_withdrawn_rejected_or_same_member_twice(): void
    {
        $withdrawn = $this->application($this->backend, ['application_status' => 'Withdrawn']);
        $rejected = $this->application($this->backend, ['application_status' => 'Rejected']);
        $applicant = User::factory()->create();
        $asDesigner = $this->application($this->designer, ['applicant_id' => $applicant->user_id]);
        $asBackend = $this->application($this->backend, ['applicant_id' => $applicant->user_id]);
        Sanctum::actingAs($this->creator);

        $this->patchJson("/api/applications/{$withdrawn->application_id}/accept")->assertUnprocessable();
        $this->patchJson("/api/applications/{$rejected->application_id}/accept")->assertUnprocessable();
        $this->patchJson("/api/applications/{$asDesigner->application_id}/accept")->assertOk();
        $this->patchJson("/api/applications/{$asBackend->application_id}/accept")
            ->assertUnprocessable()
            ->assertJsonPath('errors.application.0', 'Pelamar ini sudah menjadi anggota tim campaign ini.');
    }

    public function test_reject_and_completed_campaign_rules(): void
    {
        $app = $this->application($this->designer);
        $other = $this->application($this->backend);
        Sanctum::actingAs($this->creator);

        $this->patchJson("/api/applications/{$app->application_id}/reject")->assertOk()->assertJsonPath('status', 'Rejected');
        $this->assertSame(1, AppNotification::where('user_id', $app->applicant_id)->where('type', 'application_rejected')->count());
        $this->patchJson("/api/applications/{$app->application_id}/accept")->assertUnprocessable();

        $this->campaign->update(['status' => 'Completed']);
        $this->patchJson("/api/applications/{$other->application_id}/accept")->assertUnprocessable();
    }

    public function test_accept_still_allowed_after_registration_deadline(): void
    {
        $app = $this->application($this->designer);
        $this->campaign->update(['registration_deadline' => now()->subDay()]);
        Sanctum::actingAs($this->creator);

        $this->patchJson("/api/applications/{$app->application_id}/accept")->assertOk();
    }

    // --- Workspace ---

    public function test_workspace_is_private_to_team_members(): void
    {
        $app = $this->application($this->designer);
        Sanctum::actingAs($this->creator);
        $this->getJson("/api/campaigns/{$this->campaign->campaign_id}/team")->assertNotFound();
        $this->patchJson("/api/applications/{$app->application_id}/accept")->assertOk();

        Sanctum::actingAs(User::factory()->create());
        $this->getJson("/api/campaigns/{$this->campaign->campaign_id}/team")->assertForbidden();
        $this->getJson("/api/campaigns/{$this->campaign->campaign_id}")->assertJsonPath('has_team', true)->assertJsonPath('is_team_member', false);
    }

    public function test_only_creator_updates_workspace_links_with_valid_urls(): void
    {
        $app = $this->application($this->designer);
        Sanctum::actingAs($this->creator);
        $this->patchJson("/api/applications/{$app->application_id}/accept")->assertOk();
        $team = Team::sole();

        $this->patchJson("/api/teams/{$team->team_id}/workspace", ['communication_url' => 'javascript:alert(1)'])
            ->assertJsonValidationErrors('communication_url');
        $this->patchJson("/api/teams/{$team->team_id}/workspace", [
            'communication_url' => 'https://discord.gg/abc',
            'repository_url' => 'https://github.com/tim/repo',
            'first_meeting_at' => now()->addDays(2)->toIso8601String(),
        ])->assertOk()->assertJsonPath('communication_url', 'https://discord.gg/abc')->assertJsonPath('can_edit', true);

        Sanctum::actingAs($app->applicant);
        $this->patchJson("/api/teams/{$team->team_id}/workspace", ['repository_url' => 'https://evil.example'])->assertForbidden();
        $this->getJson("/api/campaigns/{$this->campaign->campaign_id}/team")->assertJsonPath('repository_url', 'https://github.com/tim/repo');
    }
}
