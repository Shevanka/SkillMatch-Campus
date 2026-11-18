<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // migrate:fresh menghapus tabel tetapi tidak menghapus TYPE Postgres; hapus dulu agar idempoten.
        $this->down();

        DB::unprepared(<<<'SQL'
            CREATE TYPE proficiency_level_enum AS ENUM ('Beginner', 'Intermediate', 'Advanced');
            CREATE TYPE campaign_type_enum AS ENUM ('Study Group', 'Competition', 'Project', 'Research', 'Organization');
            CREATE TYPE campaign_status_enum AS ENUM ('Draft', 'Open', 'Closed', 'In Progress', 'Completed');
            CREATE TYPE application_status_enum AS ENUM ('Pending', 'Reviewed', 'Accepted', 'Rejected', 'Withdrawn');
            CREATE TYPE collaboration_mode_enum AS ENUM ('Online', 'Offline', 'Hybrid');
            -- Tambahan: tujuan kolaborasi pengguna (PRD 6.2), selaras dengan campaign_type_enum.
            CREATE TYPE collaboration_goal_enum AS ENUM ('Study', 'Competition', 'Project', 'Research', 'Organization');
        SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DROP TYPE IF EXISTS collaboration_goal_enum CASCADE;
            DROP TYPE IF EXISTS collaboration_mode_enum CASCADE;
            DROP TYPE IF EXISTS application_status_enum CASCADE;
            DROP TYPE IF EXISTS campaign_status_enum CASCADE;
            DROP TYPE IF EXISTS campaign_type_enum CASCADE;
            DROP TYPE IF EXISTS proficiency_level_enum CASCADE;
        SQL);
    }
};
