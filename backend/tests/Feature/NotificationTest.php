<?php

namespace Tests\Feature;

use App\Models\AppNotification;
use App\Models\Application;
use App\Models\Campaign;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class NotificationTest extends TestCase
{
    use RefreshDatabase;

    private User $creator;

    private User $applicant;

    private Application $application;

    protected function setUp(): void
    {
        parent::setUp();
        $this->creator = User::factory()->create();
        $this->applicant = User::factory()->create();
        $campaign = Campaign::create([
            'creator_id' => $this->creator->user_id, 'title' => 'Tim', 'type' => 'Project', 'description' => 'x',
            'registration_deadline' => now()->addDays(5), 'mode' => 'Online', 'status' => 'Open',
        ]);
        $role = $campaign->roles()->create(['role_name' => 'Dev', 'slots_needed' => 1]);
        $this->application = Application::create(['role_id' => $role->role_id, 'applicant_id' => $this->applicant->user_id]);
    }

    private function notify(User $user, string $type, array $attrs = []): AppNotification
    {
        return AppNotification::create(array_replace([
            'user_id' => $user->user_id, 'type' => $type, 'message' => 'Pesan '.$type,
            'related_entity_type' => 'application', 'related_entity_id' => $this->application->application_id,
        ], $attrs));
    }

    public function test_lists_own_notifications_newest_first_with_unread_count_and_links(): void
    {
        $this->notify($this->applicant, 'application_reviewed', ['created_at' => now()->subHour()]);
        $this->notify($this->applicant, 'application_accepted');
        $this->notify($this->creator, 'application_received');
        $campaignId = $this->application->role->campaign_id;

        Sanctum::actingAs($this->applicant);
        $this->getJson('/api/me/notifications')->assertOk()
            ->assertJsonPath('unread_count', 2)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.type', 'application_accepted')
            ->assertJsonPath('data.0.link', "/campaigns/{$campaignId}/team")
            ->assertJsonPath('data.1.link', '/me/applications');

        Sanctum::actingAs($this->creator);
        $this->getJson('/api/me/notifications')->assertJsonPath('data.0.link', "/campaigns/{$campaignId}/applicants");
    }

    public function test_mark_read_only_for_owner_and_mark_all(): void
    {
        $mine = $this->notify($this->applicant, 'application_reviewed');
        $this->notify($this->applicant, 'application_rejected');
        $other = $this->notify($this->creator, 'application_received');

        Sanctum::actingAs($this->applicant);
        $this->patchJson("/api/notifications/{$other->notification_id}/read")->assertForbidden();
        $this->patchJson("/api/notifications/{$mine->notification_id}/read")->assertOk()->assertJsonPath('is_read', true);
        $this->getJson('/api/me/notifications?unread=1')->assertJsonPath('unread_count', 1)->assertJsonCount(1, 'data');

        $this->postJson('/api/me/notifications/read-all')->assertOk()->assertJsonPath('marked', 1);
        $this->getJson('/api/me/notifications')->assertJsonPath('unread_count', 0);
        $this->assertNull($other->fresh()->read_at, 'Notifikasi pengguna lain tidak ikut ditandai');
    }

    public function test_guest_cannot_read_notifications(): void
    {
        $this->getJson('/api/me/notifications')->assertUnauthorized();
    }
}
