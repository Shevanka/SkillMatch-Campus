<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            CREATE TABLE campaigns (
                campaign_id BIGSERIAL PRIMARY KEY,
                creator_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                title VARCHAR(150) NOT NULL,
                type campaign_type_enum NOT NULL,
                description TEXT NOT NULL,
                expected_output TEXT,
                registration_deadline TIMESTAMPTZ NOT NULL,
                collaboration_start DATE,
                collaboration_end DATE,
                mode collaboration_mode_enum NOT NULL,
                location VARCHAR(150),
                commitment_hours_per_week NUMERIC(4,1),
                status campaign_status_enum NOT NULL DEFAULT 'Draft',
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                CHECK (commitment_hours_per_week IS NULL OR commitment_hours_per_week > 0),
                CHECK (collaboration_end IS NULL OR collaboration_start IS NULL OR collaboration_end >= collaboration_start)
            );

            -- Tambahan: slot pertemuan yang dibutuhkan campaign, dipakai untuk Schedule Overlap (PRD 7.3).
            CREATE TABLE campaign_meeting_slots (
                slot_id BIGSERIAL PRIMARY KEY,
                campaign_id BIGINT NOT NULL REFERENCES campaigns(campaign_id) ON DELETE CASCADE,
                day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,
                CHECK (start_time < end_time)
            );

            CREATE TABLE campaign_roles (
                role_id BIGSERIAL PRIMARY KEY,
                campaign_id BIGINT NOT NULL REFERENCES campaigns(campaign_id) ON DELETE CASCADE,
                role_name VARCHAR(100) NOT NULL,
                slots_needed SMALLINT NOT NULL DEFAULT 1 CHECK (slots_needed > 0),
                requirements TEXT,
                screening_question TEXT,
                -- Tambahan: hard constraint "required skill policy strict" (PRD 7.4).
                strict_required_skills BOOLEAN NOT NULL DEFAULT FALSE,
                UNIQUE (campaign_id, role_name)
            );

            CREATE TABLE campaign_role_skills (
                role_id BIGINT NOT NULL REFERENCES campaign_roles(role_id) ON DELETE CASCADE,
                skill_id BIGINT NOT NULL REFERENCES skills(skill_id) ON DELETE CASCADE,
                minimum_proficiency proficiency_level_enum NOT NULL,
                is_required BOOLEAN NOT NULL DEFAULT TRUE,
                PRIMARY KEY (role_id, skill_id)
            );

            CREATE INDEX idx_campaigns_discovery ON campaigns (status, type, registration_deadline);
            CREATE INDEX idx_campaigns_creator ON campaigns (creator_id);
            CREATE INDEX idx_role_skills_skill ON campaign_role_skills (skill_id, is_required);
            CREATE INDEX idx_meeting_slots_campaign ON campaign_meeting_slots (campaign_id);
        SQL);
    }

    public function down(): void
    {
        DB::unprepared('DROP TABLE IF EXISTS campaign_role_skills, campaign_roles, campaign_meeting_slots, campaigns CASCADE;');
    }
};
