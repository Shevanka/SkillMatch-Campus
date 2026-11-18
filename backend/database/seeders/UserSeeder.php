<?php

namespace Database\Seeders;

use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Data fiktif. Semua akun memakai password "password".
 * Hari: 1 = Senin ... 7 = Minggu (ISO-8601).
 */
class UserSeeder extends Seeder
{
    public const USERS = [
        'raka' => [
            'full_name' => 'Raka Pratama', 'email' => 'raka@student.pens.ac.id', 'study_program' => 'Teknik Informatika',
            'cohort_year' => 2023, 'domicile' => 'Surabaya', 'interest_category' => 'Web Development',
            'bio' => 'Backend developer Laravel yang sering ikut lomba pengembangan aplikasi.',
            'preferred_mode' => 'Hybrid', 'goal' => 'Competition',
            'skills' => ['Laravel' => 'Advanced', 'PostgreSQL' => 'Intermediate', 'Docker and CI/CD' => 'Beginner'],
            'availability' => [[3, '19:00', '22:00'], [6, '08:00', '13:00']],
            'portfolios' => [['API Presensi Kampus', 'REST API Laravel untuk presensi berbasis QR.', 'https://github.com/example/presensi-api', '2025-06-10']],
        ],
        'nadia' => [
            'full_name' => 'Nadia Putri', 'email' => 'nadia@student.pens.ac.id', 'study_program' => 'Sains Data Terapan',
            'cohort_year' => 2024, 'domicile' => 'Surabaya', 'interest_category' => 'Product Design',
            'bio' => 'UI/UX designer yang suka riset pengguna dan prototyping di Figma.',
            'preferred_mode' => 'Hybrid', 'goal' => 'Competition',
            'skills' => ['Figma' => 'Advanced', 'UI Research' => 'Intermediate', 'Public Speaking' => 'Beginner'],
            'availability' => [[3, '18:00', '22:00'], [6, '08:00', '15:00'], [7, '13:00', '17:00']],
            'portfolios' => [
                ['Redesign Aplikasi Perpustakaan', 'Studi kasus UX: riset, wireframe, dan prototype high-fidelity.', 'https://www.figma.com/community/file/000000000000', '2025-09-01'],
                ['Design System Kampus', 'Komponen UI dan design tokens untuk website himpunan.', 'https://www.behance.net/gallery/000000/design-system', '2025-03-15'],
            ],
        ],
        'dimas' => [
            'full_name' => 'Dimas Saputra', 'email' => 'dimas@student.its.ac.id', 'study_program' => 'Teknik Komputer',
            'cohort_year' => 2022, 'domicile' => 'Surabaya', 'interest_category' => 'Mobile Development',
            'bio' => 'Flutter developer, sudah merilis dua aplikasi di Play Store.',
            'preferred_mode' => 'Online', 'goal' => 'Project',
            'skills' => ['Flutter' => 'Advanced', 'Kotlin' => 'Intermediate', 'Figma' => 'Beginner'],
            'availability' => [[2, '19:00', '22:00'], [4, '19:00', '22:00'], [6, '09:00', '12:00']],
            'portfolios' => [['Aplikasi Antrian Klinik', 'Aplikasi Flutter dengan notifikasi real-time.', 'https://github.com/example/antrian-klinik', '2025-01-20']],
        ],
        'salsa' => [
            'full_name' => 'Salsa Ramadhani', 'email' => 'salsa@mail.ugm.ac.id', 'study_program' => 'Ilmu Komputer',
            'cohort_year' => 2022, 'domicile' => 'Yogyakarta', 'interest_category' => 'Database Engineering',
            'bio' => 'Database engineer, tertarik pada optimasi query dan desain skema.',
            'preferred_mode' => 'Online', 'goal' => 'Project',
            'skills' => ['PostgreSQL' => 'Advanced', 'Laravel' => 'Intermediate', 'Data Analysis' => 'Intermediate'],
            'availability' => [[1, '19:00', '21:00'], [6, '08:00', '12:00']],
            'portfolios' => [['Skema Data E-Commerce', 'Desain skema PostgreSQL 3NF beserta indexing.', 'https://github.com/example/ecommerce-schema', '2025-05-05']],
        ],
        'fajar' => [
            'full_name' => 'Fajar Nugroho', 'email' => 'fajar@student.pens.ac.id', 'study_program' => 'Teknik Telekomunikasi',
            'cohort_year' => 2023, 'domicile' => 'Sidoarjo', 'interest_category' => 'Cybersecurity',
            'bio' => 'Penggemar keamanan API dan CTF.',
            'preferred_mode' => 'Hybrid', 'goal' => 'Competition',
            'skills' => ['Penetration Testing and Network Security' => 'Intermediate', 'Node.js' => 'Beginner', 'Docker and CI/CD' => 'Intermediate'],
            'availability' => [[5, '13:00', '17:00'], [6, '09:00', '12:00']],
            'portfolios' => [],
        ],
        'intan' => [
            'full_name' => 'Intan Lestari', 'email' => 'intan@students.undip.ac.id', 'study_program' => 'Statistika',
            'cohort_year' => 2022, 'domicile' => 'Semarang', 'interest_category' => 'Machine Learning',
            'bio' => 'Machine-learning engineer, fokus pada NLP berbahasa Indonesia.',
            'preferred_mode' => 'Online', 'goal' => 'Research',
            'skills' => ['Python Machine Learning' => 'Advanced', 'Data Analysis' => 'Advanced', 'Public Speaking' => 'Intermediate'],
            'availability' => [[2, '16:00', '20:00'], [7, '09:00', '12:00']],
            'portfolios' => [['Klasifikasi Sentimen Ulasan', 'Model IndoBERT untuk ulasan aplikasi.', 'https://github.com/example/sentimen-indobert', '2025-07-12']],
        ],
        'bagas' => [
            'full_name' => 'Bagas Wicaksono', 'email' => 'bagas@student.uns.ac.id', 'study_program' => 'Informatika',
            'cohort_year' => 2023, 'domicile' => 'Surakarta', 'interest_category' => 'Frontend Development',
            'bio' => 'Frontend developer Next.js, suka mengajar algoritma.',
            'preferred_mode' => 'Online', 'goal' => 'Project',
            'skills' => ['Next.js' => 'Advanced', 'React' => 'Advanced', 'Data Structures and Algorithms' => 'Advanced'],
            'availability' => [[1, '19:00', '22:00'], [3, '19:00', '22:00'], [6, '13:00', '17:00']],
            'portfolios' => [['Dashboard Nilai Mahasiswa', 'Dashboard Next.js dengan grafik interaktif.', 'https://github.com/example/dashboard-nilai', '2025-08-08']],
        ],
        'yoga' => [
            'full_name' => 'Yoga Prasetyo', 'email' => 'yoga@student.pens.ac.id', 'study_program' => 'Teknik Informatika',
            'cohort_year' => 2021, 'domicile' => 'Surabaya', 'interest_category' => 'DevOps',
            'bio' => 'DevOps enthusiast, mengelola server himpunan.',
            'preferred_mode' => 'Offline', 'goal' => 'Organization',
            'skills' => ['Docker and CI/CD' => 'Advanced', 'Python Machine Learning' => 'Beginner', 'Laravel' => 'Beginner'],
            'availability' => [[4, '15:00', '18:00'], [6, '08:00', '11:00']],
            'portfolios' => [['Pipeline CI Website Himpunan', 'GitHub Actions + Docker untuk deployment otomatis.', 'https://github.com/example/ci-himpunan', '2025-02-02']],
        ],
        'citra' => [
            'full_name' => 'Citra Maharani', 'email' => 'citra@ui.ac.id', 'study_program' => 'Manajemen',
            'cohort_year' => 2023, 'domicile' => 'Depok', 'interest_category' => 'Business Strategy',
            'bio' => 'Product dan pitching specialist, juara business case nasional.',
            'preferred_mode' => 'Hybrid', 'goal' => 'Competition',
            'skills' => ['Pitching and Business Model Canvas' => 'Advanced', 'Public Speaking' => 'Advanced', 'Project Management' => 'Intermediate'],
            'availability' => [[3, '19:00', '21:00'], [6, '09:00', '12:00']],
            'portfolios' => [['Pitch Deck Agritech', 'Deck finalis kompetisi bisnis nasional.', 'https://drive.google.com/file/d/example/view', '2025-04-18']],
        ],
        'hana' => [
            'full_name' => 'Hana Kusuma', 'email' => 'hana@student.pens.ac.id', 'study_program' => 'Teknik Multimedia Broadcasting',
            'cohort_year' => 2024, 'domicile' => 'Surabaya', 'interest_category' => 'Product Design',
            'bio' => 'Desainer UI pemula yang sedang belajar machine learning.',
            'preferred_mode' => 'Offline', 'goal' => 'Study',
            'skills' => ['Figma' => 'Intermediate', 'Copywriting' => 'Intermediate', 'Data Structures and Algorithms' => 'Beginner'],
            'availability' => [[2, '19:00', '21:00'], [6, '10:00', '12:00']],
            'portfolios' => [],
        ],
        'rizky' => [
            'full_name' => 'Rizky Firmansyah', 'email' => 'rizky@student.ub.ac.id', 'study_program' => 'Sistem Informasi',
            'cohort_year' => 2022, 'domicile' => 'Malang', 'interest_category' => 'Web Development',
            'bio' => 'Fullstack developer Laravel dan React.',
            'preferred_mode' => 'Hybrid', 'goal' => 'Competition',
            'skills' => ['Laravel' => 'Advanced', 'PostgreSQL' => 'Intermediate', 'React' => 'Intermediate'],
            'availability' => [[3, '19:00', '22:00'], [6, '08:00', '12:00']],
            'portfolios' => [['Sistem Peminjaman Lab', 'Aplikasi Laravel + React untuk peminjaman alat lab.', 'https://github.com/example/peminjaman-lab', '2025-06-30']],
        ],
        'aulia' => [
            'full_name' => 'Aulia Rahman', 'email' => 'aulia@student.pens.ac.id', 'study_program' => 'Teknik Informatika',
            'cohort_year' => 2025, 'domicile' => 'Surabaya', 'interest_category' => 'Algoritma',
            'bio' => 'Mahasiswa baru yang ingin konsisten belajar struktur data.',
            'preferred_mode' => 'Offline', 'goal' => 'Study',
            'skills' => ['Data Structures and Algorithms' => 'Beginner', 'Python Machine Learning' => 'Beginner'],
            'availability' => [[2, '19:00', '21:00'], [4, '19:00', '21:00'], [6, '09:00', '12:00']],
            'portfolios' => [],
        ],
    ];

    public function run(): void
    {
        $skillIds = Skill::pluck('skill_id', 'skill_name');

        foreach (self::USERS as $data) {
            $user = User::create([
                ...collect($data)->except(['skills', 'availability', 'portfolios'])->all(),
                'password_hash' => 'password',
            ]);

            foreach ($data['skills'] as $skill => $level) {
                $user->skills()->attach($skillIds[$skill], ['proficiency_level' => $level]);
            }
            foreach ($data['availability'] as [$day, $start, $end]) {
                $user->availability()->create(['day_of_week' => $day, 'start_time' => $start, 'end_time' => $end]);
            }
            foreach ($data['portfolios'] as [$title, $description, $url, $date]) {
                $user->portfolios()->create([
                    'title' => $title, 'description' => $description, 'project_url' => $url, 'project_date' => $date,
                ]);
            }
        }
    }
}
