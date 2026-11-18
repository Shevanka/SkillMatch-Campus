<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Campaign;
use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * Uji race condition PRD 11.6/11.7: beberapa proses menerima pelamar berbeda untuk role 1 slot
 * pada saat yang sama. Hanya satu yang boleh berhasil.
 *
 * Tidak memakai RefreshDatabase: data harus di-commit agar terlihat oleh proses worker.
 * Semua tabel dikosongkan lagi di tearDown.
 */
class AcceptRaceTest extends TestCase
{
    private const WORKERS = 4;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('migrate', ['--force' => true]);
        $this->truncate();
    }

    protected function tearDown(): void
    {
        $this->truncate();
        parent::tearDown();
    }

    private function truncate(): void
    {
        DB::unprepared('TRUNCATE notifications, team_members, teams, applications, campaign_role_skills, campaign_roles, campaign_meeting_slots, campaigns, portfolios, availability, user_skills, skills, personal_access_tokens, users RESTART IDENTITY CASCADE');
    }

    public function test_concurrent_accepts_never_exceed_slots(): void
    {
        $creator = User::factory()->create();
        $campaign = Campaign::create([
            'creator_id' => $creator->user_id, 'title' => 'Race', 'type' => 'Project', 'description' => 'x',
            'registration_deadline' => now()->addDays(3), 'mode' => 'Online', 'status' => 'Open',
        ]);
        $role = $campaign->roles()->create(['role_name' => 'Satu slot', 'slots_needed' => 1]);

        $ids = [];
        for ($i = 0; $i < self::WORKERS; $i++) {
            $ids[] = Application::create(['role_id' => $role->role_id, 'applicant_id' => User::factory()->create()->user_id])->application_id;
        }

        $startAt = microtime(true) + 3;
        $env = array_merge(getenv(), ['APP_ENV' => 'testing', 'DB_CONNECTION' => 'pgsql', 'DB_DATABASE' => config('database.connections.pgsql.database')]);
        $procs = [];
        $outputs = [];
        foreach ($ids as $id) {
            $cmd = [PHP_BINARY, base_path('tests/Support/accept_worker.php'), (string) $creator->user_id, (string) $id, sprintf('%.6f', $startAt)];
            $procs[] = proc_open($cmd, [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes, base_path(), $env);
            $outputs[] = $pipes;
        }

        $results = [];
        foreach ($procs as $i => $proc) {
            $results[] = trim(stream_get_contents($outputs[$i][1])).trim(stream_get_contents($outputs[$i][2]));
            proc_close($proc);
        }

        $accepted = array_filter($results, fn ($r) => $r === 'accepted');
        $refused = array_filter($results, fn ($r) => str_starts_with($r, 'refused: Semua slot'));

        $this->assertCount(1, $accepted, 'Hasil worker: '.implode(' | ', $results));
        $this->assertCount(self::WORKERS - 1, $refused, 'Hasil worker: '.implode(' | ', $results));
        $this->assertSame(1, Application::where('role_id', $role->role_id)->where('application_status', 'Accepted')->count());
        // Creator + satu anggota diterima, tim hanya satu.
        $this->assertSame(2, TeamMember::count());
        $this->assertSame('In Progress', $campaign->fresh()->status->value);
    }
}
