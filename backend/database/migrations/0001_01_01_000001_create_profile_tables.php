<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            CREATE TABLE users (
                user_id BIGSERIAL PRIMARY KEY,
                full_name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                study_program VARCHAR(100),
                cohort_year SMALLINT,
                domicile VARCHAR(100),
                bio TEXT,
                interest_category VARCHAR(100),
                preferred_mode collaboration_mode_enum,
                goal collaboration_goal_enum,
                open_to_collaborate BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );

            CREATE TABLE skills (
                skill_id BIGSERIAL PRIMARY KEY,
                skill_name VARCHAR(80) UNIQUE NOT NULL,
                category VARCHAR(80)
            );

            CREATE TABLE user_skills (
                user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                skill_id BIGINT NOT NULL REFERENCES skills(skill_id) ON DELETE CASCADE,
                proficiency_level proficiency_level_enum NOT NULL,
                PRIMARY KEY (user_id, skill_id)
            );

            CREATE TABLE portfolios (
                portfolio_id BIGSERIAL PRIMARY KEY,
                user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                title VARCHAR(150) NOT NULL,
                description TEXT,
                project_url VARCHAR(500),
                project_date DATE,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );

            CREATE TABLE availability (
                availability_id BIGSERIAL PRIMARY KEY,
                user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,
                CHECK (start_time < end_time)
            );

            CREATE INDEX idx_user_skills_skill ON user_skills (skill_id, proficiency_level);
            CREATE INDEX idx_portfolios_user ON portfolios (user_id);
            CREATE INDEX idx_availability_user ON availability (user_id, day_of_week);
        SQL);
    }

    public function down(): void
    {
        DB::unprepared('DROP TABLE IF EXISTS availability, portfolios, user_skills, skills, users CASCADE;');
    }
};
