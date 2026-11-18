<?php

namespace Tests\Feature;

use App\Models\Campaign;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/** Regresi: timestamptz tidak boleh bergeser mengikuti zona waktu server Postgres. */
class TimezoneTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_session_uses_utc(): void
    {
        $this->assertSame('UTC', DB::selectOne('show timezone')->TimeZone);
    }

    public function test_deadline_round_trips_as_the_same_instant(): void
    {
        $instant = Carbon::parse('2026-12-01T19:00:00+07:00');
        $campaign = Campaign::create([
            'creator_id' => User::factory()->create()->user_id, 'title' => 'Zona waktu', 'type' => 'Project', 'description' => 'x',
            'registration_deadline' => $instant, 'mode' => 'Online', 'status' => 'Open',
        ]);

        $this->assertSame('2026-12-01T12:00:00+00:00', $campaign->fresh()->registration_deadline->toIso8601String());
        $this->assertSame('2026-12-01 12:00:00+00', DB::selectOne("select registration_deadline at time zone 'UTC' || '+00' as v from campaigns")->v);
    }
}
