<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/** Skill custom: cegah duplikat seperti "Figma" dan "figma". */
return new class extends Migration
{
    public function up(): void
    {
        DB::statement('CREATE UNIQUE INDEX skills_skill_name_lower_unique ON skills (LOWER(skill_name))');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS skills_skill_name_lower_unique');
    }
};
