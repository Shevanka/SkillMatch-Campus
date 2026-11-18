<?php

namespace Tests\Feature;

use App\Enums\ApplicationStatus;
use App\Enums\CampaignStatus;
use App\Enums\ProficiencyLevel;
use App\Models\Application;
use App\Models\Campaign;
use App\Models\CampaignRole;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DatabaseIntegrityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_seed_volume_meets_prd_minimum(): void
    {
        $this->assertGreaterThanOrEqual(10, User::count());
        $this->assertGreaterThanOrEqual(12, DB::table('skills')->count());
        $this->assertGreaterThanOrEqual(8, Campaign::count());
        $this->assertGreaterThanOrEqual(15, Application::count());
        $this->assertSame(5, Application::distinct()->count('application_status'));
    }

    public function test_enums_are_cast_from_postgres(): void
    {
        $nadia = User::where('email', 'nadia@student.pens.ac.id')->firstOrFail();
        $this->assertSame(ProficiencyLevel::Advanced, $nadia->skills->firstWhere('skill_name', 'Figma')->pivot->proficiency_level);
        $this->assertInstanceOf(CampaignStatus::class, Campaign::first()->status);
        $this->assertInstanceOf(ApplicationStatus::class, Application::first()->application_status);
    }

    public function test_passwords_are_hashed(): void
    {
        $user = User::where('email', 'raka@student.pens.ac.id')->firstOrFail();
        $this->assertNotSame('password', $user->password_hash);
        $this->assertTrue(Hash::check('password', $user->password_hash));
    }

    public function test_duplicate_application_is_rejected_by_unique_constraint(): void
    {
        $existing = Application::firstOrFail();

        $this->expectException(QueryException::class);
        Application::create(['role_id' => $existing->role_id, 'applicant_id' => $existing->applicant_id]);
    }

    public function test_unique_email_constraint(): void
    {
        $this->expectException(QueryException::class);
        User::factory()->create(['email' => 'raka@student.pens.ac.id']);
    }

    public function test_deleting_campaign_cascades_to_roles_applications_and_team(): void
    {
        $campaign = Campaign::where('title', 'Hackathon Smart Campus')->firstOrFail();
        $roleIds = $campaign->roles()->pluck('role_id');
        $teamId = $campaign->team->team_id;

        $campaign->delete();

        $this->assertSame(0, CampaignRole::whereIn('role_id', $roleIds)->count());
        $this->assertSame(0, Application::whereIn('role_id', $roleIds)->count());
        $this->assertSame(0, DB::table('team_members')->where('team_id', $teamId)->count());
    }

    public function test_deleting_user_cascades_to_profile_data(): void
    {
        $user = User::where('email', 'nadia@student.pens.ac.id')->firstOrFail();
        $id = $user->user_id;

        $user->delete();

        foreach (['user_skills', 'portfolios', 'availability'] as $table) {
            $this->assertSame(0, DB::table($table)->where('user_id', $id)->count(), $table);
        }
        $this->assertSame(0, Application::where('applicant_id', $id)->count());
    }

    public function test_check_constraints_are_enforced(): void
    {
        $this->expectException(QueryException::class);
        CampaignRole::firstOrFail()->update(['slots_needed' => 0]);
    }

    public function test_seeded_accepted_count_never_exceeds_slots(): void
    {
        foreach (CampaignRole::all() as $role) {
            $this->assertLessThanOrEqual($role->slots_needed, $role->acceptedCount(), $role->role_name);
        }
    }
}
