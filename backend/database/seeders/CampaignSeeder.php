<?php

namespace Database\Seeders;

use App\Models\Application;
use App\Models\AppNotification;
use App\Models\Campaign;
use App\Models\CampaignRole;
use App\Models\Skill;
use App\Models\Team;
use App\Models\User;
use App\Services\MatchScoringService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * Campaign, role, dan application demo.
 * Deadline relatif terhadap hari seeding supaya demo selalu valid.
 * Role skill: [nama skill, minimum proficiency, required?].
 * Application: [username applicant, status].
 */
class CampaignSeeder extends Seeder
{
    public function campaigns(): array
    {
        return [
            [
                'creator' => 'raka', 'title' => 'Inovasi Aplikasi Edukasi GEMASTIK', 'type' => 'Competition',
                'description' => 'Membangun aplikasi edukasi untuk divisi Pengembangan Aplikasi Permainan/Edukasi GEMASTIK. Butuh tim lintas disiplin yang siap berkomitmen hingga final.',
                'expected_output' => 'Prototype aplikasi, proposal, dan video demo untuk babak penyisihan.',
                'deadline' => 14, 'start' => 21, 'end' => 90, 'mode' => 'Hybrid', 'location' => 'Surabaya',
                'hours' => 8, 'status' => 'Open',
                'slots' => [[3, '19:00', '21:00'], [6, '09:00', '12:00']],
                'roles' => [
                    ['UI/UX Designer', 1, 'Mampu riset pengguna dan membuat prototype high-fidelity.', 'Ceritakan satu keputusan desain yang kamu ambil berdasarkan riset pengguna.', false,
                        [['Figma', 'Advanced', true], ['UI Research', 'Intermediate', false]],
                        [['hana', 'Pending']]],
                    ['Pitcher and Presentation Strategist', 1, 'Menyusun narasi pitch dan membawakan presentasi final.', 'Apa pengalaman pitching yang paling berkesan?', false,
                        [['Pitching and Business Model Canvas', 'Intermediate', true], ['Public Speaking', 'Intermediate', false]],
                        [['citra', 'Pending']]],
                    ['Backend Developer', 1, 'Membangun REST API dan skema database.', 'Bagaimana kamu mencegah race condition pada API?', false,
                        [['Laravel', 'Intermediate', true], ['PostgreSQL', 'Intermediate', false]],
                        [['rizky', 'Reviewed'], ['salsa', 'Pending']]],
                ],
            ],
            [
                'creator' => 'citra', 'title' => 'Inkubasi Startup Logistik Kampus', 'type' => 'Project',
                'description' => 'Startup pengiriman barang antar-fakultas. Kami sedang membangun MVP aplikasi mobile untuk program inkubasi kampus.',
                'expected_output' => 'MVP aplikasi mobile dan backend yang siap diuji 50 pengguna.',
                'deadline' => 10, 'start' => 14, 'end' => 120, 'mode' => 'Online', 'location' => null,
                'hours' => 10, 'status' => 'Open',
                'slots' => [[2, '19:00', '21:00']],
                'roles' => [
                    ['Mobile Engineer', 2, 'Membangun aplikasi Flutter untuk kurir dan pengirim.', null, false,
                        [['Flutter', 'Advanced', true], ['Kotlin', 'Intermediate', false]],
                        [['dimas', 'Accepted']]],
                    ['Backend and Database Engineer', 1, 'Mendesain skema dan API pelacakan pengiriman.', null, false,
                        [['PostgreSQL', 'Advanced', true], ['Laravel', 'Intermediate', false], ['Node.js', 'Intermediate', false]],
                        [['salsa', 'Pending']]],
                ],
            ],
            [
                'creator' => 'aulia', 'title' => 'Study Group Struktur Data', 'type' => 'Study Group',
                'description' => 'Belajar bersama Struktur Data selama 4 minggu: linked list, stack, queue, tree, dan graph. Pertemuan tatap muka di perpustakaan.',
                'expected_output' => 'Setiap anggota menyelesaikan 30 soal latihan dan satu mini project.',
                'deadline' => 7, 'start' => 10, 'end' => 38, 'mode' => 'Offline', 'location' => 'Perpustakaan PENS, Surabaya',
                'hours' => 4, 'status' => 'Open',
                'slots' => [[2, '19:00', '21:00'], [6, '09:00', '11:00']],
                'roles' => [
                    ['Peer Learner', 4, 'Siap hadir rutin dan mengerjakan latihan mingguan.', 'Topik apa yang paling ingin kamu kuasai?', false,
                        [['Data Structures and Algorithms', 'Beginner', true]],
                        [['hana', 'Accepted'], ['nadia', 'Withdrawn']]],
                    ['Peer Mentor', 1, 'Membimbing diskusi dan membahas solusi soal.', 'Bagaimana kamu menjelaskan rekursi ke pemula?', true,
                        [['Data Structures and Algorithms', 'Advanced', true]],
                        [['bagas', 'Pending']]],
                ],
            ],
            [
                'creator' => 'intan', 'title' => 'Riset Mini Deteksi Phishing', 'type' => 'Research',
                'description' => 'Riset mini mendeteksi URL phishing dengan machine learning untuk diajukan ke seminar nasional.',
                'expected_output' => 'Dataset, model baseline, dan draft paper.',
                'deadline' => 12, 'start' => 15, 'end' => 75, 'mode' => 'Hybrid', 'location' => 'Semarang / Online',
                'hours' => 6, 'status' => 'Open',
                'slots' => [[2, '16:00', '18:00']],
                'roles' => [
                    ['ML Researcher', 1, 'Membangun dan mengevaluasi model klasifikasi.', null, false,
                        [['Python Machine Learning', 'Advanced', true], ['Data Analysis', 'Intermediate', false]],
                        [['yoga', 'Rejected']]],
                    ['Security Analyst', 1, 'Menyusun fitur dan memvalidasi pola serangan phishing.', 'Sebutkan tiga ciri URL phishing.', true,
                        [['Penetration Testing and Network Security', 'Intermediate', true]],
                        [['fajar', 'Pending']]],
                    ['Data Analyst', 1, 'Membersihkan dan menganalisis dataset.', null, false,
                        [['Data Analysis', 'Intermediate', true]],
                        []],
                ],
            ],
            [
                'creator' => 'bagas', 'title' => 'Dashboard Akademik Next.js', 'type' => 'Project',
                'description' => 'Proyek portofolio: dashboard akademik open-source untuk memantau progres studi mahasiswa.',
                'expected_output' => 'Aplikasi web yang ter-deploy dan repository publik.',
                'deadline' => 20, 'start' => 25, 'end' => 85, 'mode' => 'Online', 'location' => null,
                'hours' => 5, 'status' => 'Open',
                'slots' => [[3, '19:00', '21:00']],
                'roles' => [
                    ['Frontend Developer', 2, 'Membangun halaman dashboard dan komponen grafik.', null, false,
                        [['Next.js', 'Intermediate', true], ['React', 'Intermediate', false]],
                        [['rizky', 'Rejected']]],
                    ['UI/UX Designer', 1, 'Merancang alur dan tampilan dashboard.', null, false,
                        [['Figma', 'Intermediate', true]],
                        [['nadia', 'Reviewed'], ['hana', 'Pending']]],
                ],
            ],
            [
                'creator' => 'yoga', 'title' => 'Volunteer Tim IT Himpunan', 'type' => 'Organization',
                'description' => 'Himpunan mahasiswa mencari volunteer untuk mengelola infrastruktur dan konten website.',
                'expected_output' => 'Website himpunan yang stabil dan konten rutin setiap minggu.',
                'deadline' => 9, 'start' => 12, 'end' => 180, 'mode' => 'Offline', 'location' => 'Sekretariat Himpunan, Surabaya',
                'hours' => 3, 'status' => 'Open',
                'slots' => [[4, '15:00', '17:00']],
                'roles' => [
                    ['DevOps Volunteer', 1, 'Mengelola deployment dan backup server.', null, false,
                        [['Docker and CI/CD', 'Intermediate', true]],
                        [['raka', 'Pending']]],
                    ['Content Writer', 1, 'Menulis artikel kegiatan himpunan.', null, false,
                        [['Copywriting', 'Beginner', true]],
                        []],
                ],
            ],
            [
                'creator' => 'fajar', 'title' => 'Hackathon Smart Campus', 'type' => 'Competition',
                'description' => 'Tim hackathon 48 jam bertema smart campus. Formasi sudah lengkap dan sedang berjalan.',
                'expected_output' => 'Prototype web dan pitch deck.',
                'deadline' => -3, 'start' => 1, 'end' => 30, 'mode' => 'Hybrid', 'location' => 'Surabaya',
                'hours' => 12, 'status' => 'In Progress',
                'slots' => [[6, '09:00', '12:00']],
                'roles' => [
                    ['Backend Developer', 1, 'Membangun API.', null, false,
                        [['Laravel', 'Intermediate', true]],
                        [['rizky', 'Accepted']]],
                    ['Frontend Developer', 1, 'Membangun antarmuka web.', null, false,
                        [['Next.js', 'Intermediate', true]],
                        [['bagas', 'Accepted']]],
                ],
                'workspace' => [
                    'communication_url' => 'https://discord.gg/example-smartcampus',
                    'repository_url' => 'https://github.com/example/smart-campus-hackathon',
                    'task_board_url' => 'https://trello.com/b/example/smart-campus',
                    'first_meeting_days' => 2,
                ],
            ],
            [
                'creator' => 'dimas', 'title' => 'Capstone Aplikasi Flutter Kesehatan', 'type' => 'Project',
                'description' => 'Draft campaign capstone aplikasi pemantauan kesehatan mahasiswa.',
                'expected_output' => 'Aplikasi Flutter dan laporan capstone.',
                'deadline' => 30, 'start' => 35, 'end' => 150, 'mode' => 'Hybrid', 'location' => 'Surabaya',
                'hours' => 8, 'status' => 'Draft',
                'slots' => [],
                'roles' => [
                    ['Mobile Developer', 1, null, null, false, [['Flutter', 'Intermediate', true]], []],
                    ['Backend Developer', 1, null, null, false, [['Laravel', 'Intermediate', true]], []],
                ],
            ],
            [
                'creator' => 'salsa', 'title' => 'Business Case Competition Nasional', 'type' => 'Competition',
                'description' => 'Tim business case untuk kompetisi tingkat nasional. Pendaftaran sudah ditutup.',
                'expected_output' => 'Analisis kasus dan presentasi final.',
                'deadline' => -5, 'start' => 0, 'end' => 20, 'mode' => 'Online', 'location' => null,
                'hours' => 6, 'status' => 'Closed',
                'slots' => [[6, '09:00', '11:00']],
                'roles' => [
                    ['Business Analyst', 1, null, null, false, [['Data Analysis', 'Intermediate', true]], [['intan', 'Pending']]],
                    ['Presenter', 1, null, null, false, [['Public Speaking', 'Advanced', true]], [['citra', 'Rejected']]],
                ],
            ],
            [
                'creator' => 'hana', 'title' => 'Kelompok Belajar Machine Learning', 'type' => 'Study Group',
                'description' => 'Belajar dasar machine learning dengan Python secara online setiap Minggu pagi.',
                'expected_output' => 'Setiap anggota menyelesaikan satu notebook klasifikasi.',
                'deadline' => 15, 'start' => 18, 'end' => 60, 'mode' => 'Online', 'location' => null,
                'hours' => 3, 'status' => 'Open',
                'slots' => [[7, '09:00', '11:00']],
                'roles' => [
                    ['Learner', 5, 'Mau belajar konsisten setiap minggu.', null, false,
                        [['Python Machine Learning', 'Beginner', true]],
                        [['aulia', 'Pending']]],
                    ['Mentor', 1, 'Membimbing sesi dan me-review notebook anggota.', null, false,
                        [['Python Machine Learning', 'Advanced', true]],
                        [['intan', 'Accepted']]],
                ],
            ],
        ];
    }

    public function run(): void
    {
        $users = User::pluck('user_id', 'email');
        $userId = fn (string $key) => $users[UserSeeder::USERS[$key]['email']];
        $skillIds = Skill::pluck('skill_id', 'skill_name');
        $today = Carbon::today();

        foreach ($this->campaigns() as $data) {
            $campaign = Campaign::create([
                'creator_id' => $userId($data['creator']),
                'title' => $data['title'],
                'type' => $data['type'],
                'description' => $data['description'],
                'expected_output' => $data['expected_output'],
                'registration_deadline' => $today->copy()->addDays($data['deadline'])->setTime(23, 59),
                'collaboration_start' => $today->copy()->addDays($data['start']),
                'collaboration_end' => $today->copy()->addDays($data['end']),
                'mode' => $data['mode'],
                'location' => $data['location'],
                'commitment_hours_per_week' => $data['hours'],
                'status' => $data['status'],
            ]);

            foreach ($data['slots'] as [$day, $start, $end]) {
                $campaign->meetingSlots()->create(['day_of_week' => $day, 'start_time' => $start, 'end_time' => $end]);
            }

            foreach ($data['roles'] as [$name, $slots, $requirements, $question, $strict, $skills, $applications]) {
                $role = $campaign->roles()->create([
                    'role_name' => $name, 'slots_needed' => $slots, 'requirements' => $requirements,
                    'screening_question' => $question, 'strict_required_skills' => $strict,
                ]);
                foreach ($skills as [$skill, $min, $required]) {
                    $role->skills()->attach($skillIds[$skill], ['minimum_proficiency' => $min, 'is_required' => $required]);
                }
                foreach ($applications as [$applicant, $status]) {
                    $this->createApplication($campaign, $role, $userId($applicant), $status, $data['workspace'] ?? null);
                }
            }
        }
    }

    private function createApplication(Campaign $campaign, CampaignRole $role, int $applicantId, string $status, ?array $workspace): void
    {
        // Skor dihitung dengan rumus yang sama seperti saat apply (snapshot).
        $match = app(MatchScoringService::class)->score(User::findOrFail($applicantId), $role->load(['skills', 'campaign.meetingSlots']));

        $application = Application::create([
            'match_score' => $match['score'],
            'match_explanation' => $match,
            'role_id' => $role->role_id,
            'applicant_id' => $applicantId,
            'cover_letter' => 'Saya tertarik bergabung sebagai '.$role->role_name.' dan siap berkomitmen sesuai jadwal tim.',
            'screening_answer' => $role->screening_question ? 'Jawaban contoh untuk pertanyaan screening.' : null,
            'application_status' => $status,
        ]);

        if ($status !== 'Accepted') {
            return;
        }

        $team = Team::firstOrCreate(
            ['campaign_id' => $campaign->campaign_id],
            [
                'team_name' => $campaign->title,
                'communication_url' => $workspace['communication_url'] ?? null,
                'repository_url' => $workspace['repository_url'] ?? null,
                'task_board_url' => $workspace['task_board_url'] ?? null,
                'first_meeting_at' => isset($workspace['first_meeting_days'])
                    ? Carbon::today()->addDays($workspace['first_meeting_days'])->setTime(19, 0) : null,
            ],
        );
        if ($team->wasRecentlyCreated) {
            $team->members()->create(['user_id' => $campaign->creator_id, 'role_id' => null]);
        }
        $team->members()->create(['user_id' => $applicantId, 'role_id' => $role->role_id]);

        AppNotification::create([
            'user_id' => $applicantId,
            'type' => 'application_accepted',
            'message' => 'Selamat! Lamaran Anda sebagai '.$role->role_name.' di "'.$campaign->title.'" diterima.',
            'related_entity_type' => 'application',
            'related_entity_id' => $application->application_id,
        ]);
    }
}
