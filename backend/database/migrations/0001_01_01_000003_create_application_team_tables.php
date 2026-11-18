<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            CREATE TABLE applications (
                application_id BIGSERIAL PRIMARY KEY,
                role_id BIGINT NOT NULL REFERENCES campaign_roles(role_id) ON DELETE CASCADE,
                applicant_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                cover_letter VARCHAR(500),
                screening_answer TEXT,
                match_score NUMERIC(5,2) CHECK (match_score BETWEEN 0 AND 100),
                match_explanation JSONB,
                application_status application_status_enum NOT NULL DEFAULT 'Pending',
                applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                UNIQUE (role_id, applicant_id)
            );

            CREATE TABLE teams (
                team_id BIGSERIAL PRIMARY KEY,
                campaign_id BIGINT UNIQUE NOT NULL REFERENCES campaigns(campaign_id) ON DELETE CASCADE,
                team_name VARCHAR(150) NOT NULL,
                communication_url VARCHAR(500),
                repository_url VARCHAR(500),
                task_board_url VARCHAR(500),
                first_meeting_at TIMESTAMPTZ,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );

            CREATE TABLE team_members (
                team_id BIGINT NOT NULL REFERENCES teams(team_id) ON DELETE CASCADE,
                user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                role_id BIGINT REFERENCES campaign_roles(role_id) ON DELETE SET NULL,
                joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                PRIMARY KEY (team_id, user_id)
            );

            CREATE TABLE notifications (
                notification_id BIGSERIAL PRIMARY KEY,
                user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                type VARCHAR(50) NOT NULL,
                message TEXT NOT NULL,
                related_entity_type VARCHAR(50),
                related_entity_id BIGINT,
                read_at TIMESTAMPTZ,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );

            CREATE INDEX idx_applications_role_status_score ON applications (role_id, application_status, match_score DESC);
            CREATE INDEX idx_applications_applicant ON applications (applicant_id, applied_at DESC);
            CREATE INDEX idx_notifications_user ON notifications (user_id, created_at DESC);
        SQL);
    }

    public function down(): void
    {
        DB::unprepared('DROP TABLE IF EXISTS notifications, team_members, teams, applications CASCADE;');
    }
};
