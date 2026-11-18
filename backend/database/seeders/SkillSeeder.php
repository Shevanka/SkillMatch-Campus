<?php

namespace Database\Seeders;

use App\Models\Skill;
use Illuminate\Database\Seeder;

class SkillSeeder extends Seeder
{
    public const SKILLS = [
        ['Laravel', 'Backend'],
        ['Node.js', 'Backend'],
        ['PostgreSQL', 'Database'],
        ['Flutter', 'Mobile'],
        ['Kotlin', 'Mobile'],
        ['Next.js', 'Frontend'],
        ['React', 'Frontend'],
        ['Figma', 'Design'],
        ['UI Research', 'Design'],
        ['Pitching and Business Model Canvas', 'Business'],
        ['Public Speaking', 'Business'],
        ['Copywriting', 'Business'],
        ['Project Management', 'Business'],
        ['Python Machine Learning', 'Data'],
        ['Data Analysis', 'Data'],
        ['Docker and CI/CD', 'DevOps'],
        ['Penetration Testing and Network Security', 'Security'],
        ['Data Structures and Algorithms', 'Computer Science'],
    ];

    public function run(): void
    {
        foreach (self::SKILLS as [$name, $category]) {
            Skill::create(['skill_name' => $name, 'category' => $category]);
        }
    }
}
