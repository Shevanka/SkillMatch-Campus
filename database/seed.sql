--
-- PostgreSQL database dump
--

\restrict yZ96P1cBe6SBfgLfJeXJAv4rytr5BipHcfLNLe9oBzZOCq0FluVmtRaSl01Ztnj

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.users VALUES (1, 'Raka Pratama', 'raka@student.pens.ac.id', '$2y$12$kGyZCaYVsZZaMBXwmozVC.XPZp77Hi6QV9Stdogg24F9gBBWTVcHG', 'Teknik Informatika', 2023, 'Surabaya', 'Backend developer Laravel yang sering ikut lomba pengembangan aplikasi.', 'Web Development', 'Hybrid', 'Competition', true, '2026-11-18 18:51:34+07', '2026-11-18 18:51:34+07');
INSERT INTO public.users VALUES (2, 'Nadia Putri', 'nadia@student.pens.ac.id', '$2y$12$nYCOwdZR9pPT5HysM4rVIOdRdBB87kdVk5F05tcZx.XGWb5EUMEtu', 'Sains Data Terapan', 2024, 'Surabaya', 'UI/UX designer yang suka riset pengguna dan prototyping di Figma.', 'Product Design', 'Hybrid', 'Competition', true, '2026-11-18 18:51:34+07', '2026-11-18 18:51:34+07');
INSERT INTO public.users VALUES (3, 'Dimas Saputra', 'dimas@student.its.ac.id', '$2y$12$DebZFdjdeIhzU0nhEUFrwO9ONPGiG6FYKg9.A09bElAik0piu/bla', 'Teknik Komputer', 2022, 'Surabaya', 'Flutter developer, sudah merilis dua aplikasi di Play Store.', 'Mobile Development', 'Online', 'Project', true, '2026-11-18 18:51:35+07', '2026-11-18 18:51:35+07');
INSERT INTO public.users VALUES (4, 'Salsa Ramadhani', 'salsa@mail.ugm.ac.id', '$2y$12$3/bzmAG1HDkklkxeENjikeNS/cknGRdHtPVqhKLKvNehOXNAblFNO', 'Ilmu Komputer', 2022, 'Yogyakarta', 'Database engineer, tertarik pada optimasi query dan desain skema.', 'Database Engineering', 'Online', 'Project', true, '2026-11-18 18:51:35+07', '2026-11-18 18:51:35+07');
INSERT INTO public.users VALUES (5, 'Fajar Nugroho', 'fajar@student.pens.ac.id', '$2y$12$C.7tGr.JXcwtcT7YEKbLTuy695tA8TKGRNvN5HuR/4fYww1SzYpKS', 'Teknik Telekomunikasi', 2023, 'Sidoarjo', 'Penggemar keamanan API dan CTF.', 'Cybersecurity', 'Hybrid', 'Competition', true, '2026-11-18 18:51:35+07', '2026-11-18 18:51:35+07');
INSERT INTO public.users VALUES (6, 'Intan Lestari', 'intan@students.undip.ac.id', '$2y$12$vmawpkG6uLCRzbZ2Vtg3COn.2rrtgFYcJrW7X4TP3zMWvnyHFbgWa', 'Statistika', 2022, 'Semarang', 'Machine-learning engineer, fokus pada NLP berbahasa Indonesia.', 'Machine Learning', 'Online', 'Research', true, '2026-11-18 18:51:35+07', '2026-11-18 18:51:35+07');
INSERT INTO public.users VALUES (7, 'Bagas Wicaksono', 'bagas@student.uns.ac.id', '$2y$12$qIHlRJRvg7E4rSLW3hNJA.Gf7pF2KXD/fIGHN24F5FDlEf72KCBGq', 'Informatika', 2023, 'Surakarta', 'Frontend developer Next.js, suka mengajar algoritma.', 'Frontend Development', 'Online', 'Project', true, '2026-11-18 18:51:35+07', '2026-11-18 18:51:35+07');
INSERT INTO public.users VALUES (8, 'Yoga Prasetyo', 'yoga@student.pens.ac.id', '$2y$12$CLFpds/0NiHwrD8zoMdktedzE3QT5TGO2D30CmGfr4eyu2O5brKvK', 'Teknik Informatika', 2021, 'Surabaya', 'DevOps enthusiast, mengelola server himpunan.', 'DevOps', 'Offline', 'Organization', true, '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.users VALUES (9, 'Citra Maharani', 'citra@ui.ac.id', '$2y$12$4WHubieJIoCQAu67cjRJWOjJndgxrCQ84Co8XjZH23xFbS7z03pIC', 'Manajemen', 2023, 'Depok', 'Product dan pitching specialist, juara business case nasional.', 'Business Strategy', 'Hybrid', 'Competition', true, '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.users VALUES (10, 'Hana Kusuma', 'hana@student.pens.ac.id', '$2y$12$Ur2VCX881CRPYRhiPVbmTeX/5Pqcqc6dmwmEFfaWRilfCxiAqxVaO', 'Teknik Multimedia Broadcasting', 2024, 'Surabaya', 'Desainer UI pemula yang sedang belajar machine learning.', 'Product Design', 'Offline', 'Study', true, '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.users VALUES (11, 'Rizky Firmansyah', 'rizky@student.ub.ac.id', '$2y$12$UfqDaR0U6p7rtzB9IeLLeOK9LJjJxRMN/EilVchtB.tersebCag8a', 'Sistem Informasi', 2022, 'Malang', 'Fullstack developer Laravel dan React.', 'Web Development', 'Hybrid', 'Competition', true, '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.users VALUES (12, 'Aulia Rahman', 'aulia@student.pens.ac.id', '$2y$12$3sNxkMIzZM1eupLRwSlwBu4j8xfAZXSOtMN4mYFX3n8E9yrXyDtM6', 'Teknik Informatika', 2025, 'Surabaya', 'Mahasiswa baru yang ingin konsisten belajar struktur data.', 'Algoritma', 'Offline', 'Study', true, '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');


--
-- Data for Name: campaigns; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.campaigns VALUES (1, 1, 'Inovasi Aplikasi Edukasi GEMASTIK', 'Competition', 'Membangun aplikasi edukasi untuk divisi Pengembangan Aplikasi Permainan/Edukasi GEMASTIK. Butuh tim lintas disiplin yang siap berkomitmen hingga final.', 'Prototype aplikasi, proposal, dan video demo untuk babak penyisihan.', '2026-12-03 06:59:00+07', '2026-12-09', '2027-02-16', 'Hybrid', 'Surabaya', 8.0, 'Open', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.campaigns VALUES (2, 9, 'Inkubasi Startup Logistik Kampus', 'Project', 'Startup pengiriman barang antar-fakultas. Kami sedang membangun MVP aplikasi mobile untuk program inkubasi kampus.', 'MVP aplikasi mobile dan backend yang siap diuji 50 pengguna.', '2026-11-29 06:59:00+07', '2026-12-02', '2027-03-18', 'Online', NULL, 10.0, 'Open', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.campaigns VALUES (3, 12, 'Study Group Struktur Data', 'Study Group', 'Belajar bersama Struktur Data selama 4 minggu: linked list, stack, queue, tree, dan graph. Pertemuan tatap muka di perpustakaan.', 'Setiap anggota menyelesaikan 30 soal latihan dan satu mini project.', '2026-11-26 06:59:00+07', '2026-11-28', '2026-12-26', 'Offline', 'Perpustakaan PENS, Surabaya', 4.0, 'Open', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.campaigns VALUES (4, 6, 'Riset Mini Deteksi Phishing', 'Research', 'Riset mini mendeteksi URL phishing dengan machine learning untuk diajukan ke seminar nasional.', 'Dataset, model baseline, dan draft paper.', '2026-12-01 06:59:00+07', '2026-12-03', '2027-02-01', 'Hybrid', 'Semarang / Online', 6.0, 'Open', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.campaigns VALUES (5, 7, 'Dashboard Akademik Next.js', 'Project', 'Proyek portofolio: dashboard akademik open-source untuk memantau progres studi mahasiswa.', 'Aplikasi web yang ter-deploy dan repository publik.', '2026-12-09 06:59:00+07', '2026-12-13', '2027-02-11', 'Online', NULL, 5.0, 'Open', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.campaigns VALUES (6, 8, 'Volunteer Tim IT Himpunan', 'Organization', 'Himpunan mahasiswa mencari volunteer untuk mengelola infrastruktur dan konten website.', 'Website himpunan yang stabil dan konten rutin setiap minggu.', '2026-11-28 06:59:00+07', '2026-11-30', '2027-05-17', 'Offline', 'Sekretariat Himpunan, Surabaya', 3.0, 'Open', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.campaigns VALUES (7, 5, 'Hackathon Smart Campus', 'Competition', 'Tim hackathon 48 jam bertema smart campus. Formasi sudah lengkap dan sedang berjalan.', 'Prototype web dan pitch deck.', '2026-11-16 06:59:00+07', '2026-11-19', '2026-12-18', 'Hybrid', 'Surabaya', 12.0, 'In Progress', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.campaigns VALUES (8, 3, 'Capstone Aplikasi Flutter Kesehatan', 'Project', 'Draft campaign capstone aplikasi pemantauan kesehatan mahasiswa.', 'Aplikasi Flutter dan laporan capstone.', '2026-12-19 06:59:00+07', '2026-12-23', '2027-04-17', 'Hybrid', 'Surabaya', 8.0, 'Draft', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.campaigns VALUES (9, 4, 'Business Case Competition Nasional', 'Competition', 'Tim business case untuk kompetisi tingkat nasional. Pendaftaran sudah ditutup.', 'Analisis kasus dan presentasi final.', '2026-11-14 06:59:00+07', '2026-11-18', '2026-12-08', 'Online', NULL, 6.0, 'Closed', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.campaigns VALUES (10, 10, 'Kelompok Belajar Machine Learning', 'Study Group', 'Belajar dasar machine learning dengan Python secara online setiap Minggu pagi.', 'Setiap anggota menyelesaikan satu notebook klasifikasi.', '2026-12-04 06:59:00+07', '2026-12-06', '2027-01-17', 'Online', NULL, 3.0, 'Open', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');


--
-- Data for Name: campaign_roles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.campaign_roles VALUES (1, 1, 'UI/UX Designer', 1, 'Mampu riset pengguna dan membuat prototype high-fidelity.', 'Ceritakan satu keputusan desain yang kamu ambil berdasarkan riset pengguna.', false);
INSERT INTO public.campaign_roles VALUES (2, 1, 'Pitcher and Presentation Strategist', 1, 'Menyusun narasi pitch dan membawakan presentasi final.', 'Apa pengalaman pitching yang paling berkesan?', false);
INSERT INTO public.campaign_roles VALUES (3, 1, 'Backend Developer', 1, 'Membangun REST API dan skema database.', 'Bagaimana kamu mencegah race condition pada API?', false);
INSERT INTO public.campaign_roles VALUES (4, 2, 'Mobile Engineer', 2, 'Membangun aplikasi Flutter untuk kurir dan pengirim.', NULL, false);
INSERT INTO public.campaign_roles VALUES (5, 2, 'Backend and Database Engineer', 1, 'Mendesain skema dan API pelacakan pengiriman.', NULL, false);
INSERT INTO public.campaign_roles VALUES (6, 3, 'Peer Learner', 4, 'Siap hadir rutin dan mengerjakan latihan mingguan.', 'Topik apa yang paling ingin kamu kuasai?', false);
INSERT INTO public.campaign_roles VALUES (7, 3, 'Peer Mentor', 1, 'Membimbing diskusi dan membahas solusi soal.', 'Bagaimana kamu menjelaskan rekursi ke pemula?', true);
INSERT INTO public.campaign_roles VALUES (8, 4, 'ML Researcher', 1, 'Membangun dan mengevaluasi model klasifikasi.', NULL, false);
INSERT INTO public.campaign_roles VALUES (9, 4, 'Security Analyst', 1, 'Menyusun fitur dan memvalidasi pola serangan phishing.', 'Sebutkan tiga ciri URL phishing.', true);
INSERT INTO public.campaign_roles VALUES (10, 4, 'Data Analyst', 1, 'Membersihkan dan menganalisis dataset.', NULL, false);
INSERT INTO public.campaign_roles VALUES (11, 5, 'Frontend Developer', 2, 'Membangun halaman dashboard dan komponen grafik.', NULL, false);
INSERT INTO public.campaign_roles VALUES (12, 5, 'UI/UX Designer', 1, 'Merancang alur dan tampilan dashboard.', NULL, false);
INSERT INTO public.campaign_roles VALUES (13, 6, 'DevOps Volunteer', 1, 'Mengelola deployment dan backup server.', NULL, false);
INSERT INTO public.campaign_roles VALUES (14, 6, 'Content Writer', 1, 'Menulis artikel kegiatan himpunan.', NULL, false);
INSERT INTO public.campaign_roles VALUES (15, 7, 'Backend Developer', 1, 'Membangun API.', NULL, false);
INSERT INTO public.campaign_roles VALUES (16, 7, 'Frontend Developer', 1, 'Membangun antarmuka web.', NULL, false);
INSERT INTO public.campaign_roles VALUES (17, 8, 'Mobile Developer', 1, NULL, NULL, false);
INSERT INTO public.campaign_roles VALUES (18, 8, 'Backend Developer', 1, NULL, NULL, false);
INSERT INTO public.campaign_roles VALUES (19, 9, 'Business Analyst', 1, NULL, NULL, false);
INSERT INTO public.campaign_roles VALUES (20, 9, 'Presenter', 1, NULL, NULL, false);
INSERT INTO public.campaign_roles VALUES (21, 10, 'Learner', 5, 'Mau belajar konsisten setiap minggu.', NULL, false);
INSERT INTO public.campaign_roles VALUES (22, 10, 'Mentor', 1, 'Membimbing sesi dan me-review notebook anggota.', NULL, false);


--
-- Data for Name: applications; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.applications VALUES (1, 1, 10, 'Saya tertarik bergabung sebagai UI/UX Designer dan siap berkomitmen sesuai jadwal tim.', 'Jawaban contoh untuk pertanyaan screening.', 42.00, '{"score": 42, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "0 dari 1 skill opsional dimiliki", "status": "missing"}, {"text": "Figma Intermediate, satu level di bawah minimum Advanced", "status": "partial"}, {"text": "Belum tersedia Rabu 19.00–21.00", "status": "missing"}, {"text": "Belum tersedia Sabtu 09.00–12.00", "status": "missing"}, {"text": "Tujuan berbeda: Belajar dan Kompetisi", "status": "missing"}, {"text": "Mode berbeda (Offline dan Hybrid), tetapi hybrid dapat menyesuaikan", "status": "partial"}, {"text": "Profil 80% lengkap, belum ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0, "points": 0, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0.5, "points": 5, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 0.8, "points": 28, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 0.25, "points": 5, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 0.8, "points": 4, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.applications VALUES (2, 2, 9, 'Saya tertarik bergabung sebagai Pitcher and Presentation Strategist dan siap berkomitmen sesuai jadwal tim.', 'Jawaban contoh untuk pertanyaan screening.', 100.00, '{"score": 100, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "1 dari 1 skill opsional dimiliki", "status": "ok"}, {"text": "Pitching and Business Model Canvas Advanced memenuhi minimum Intermediate", "status": "ok"}, {"text": "Public Speaking Advanced memenuhi minimum Intermediate", "status": "ok"}, {"text": "Tersedia Rabu 19.00–21.00", "status": "ok"}, {"text": "Tersedia Sabtu 09.00–12.00", "status": "ok"}, {"text": "Tujuan sama: Kompetisi", "status": "ok"}, {"text": "Mode sama: Hybrid", "status": "ok"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 1, "points": 10, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 1, "points": 10, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 1, "points": 20, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.applications VALUES (3, 3, 11, 'Saya tertarik bergabung sebagai Backend Developer dan siap berkomitmen sesuai jadwal tim.', 'Jawaban contoh untuk pertanyaan screening.', 100.00, '{"score": 100, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "1 dari 1 skill opsional dimiliki", "status": "ok"}, {"text": "Laravel Advanced memenuhi minimum Intermediate", "status": "ok"}, {"text": "PostgreSQL Intermediate memenuhi minimum Intermediate", "status": "ok"}, {"text": "Tersedia Rabu 19.00–21.00", "status": "ok"}, {"text": "Tersedia Sabtu 09.00–12.00", "status": "ok"}, {"text": "Tujuan sama: Kompetisi", "status": "ok"}, {"text": "Mode sama: Hybrid", "status": "ok"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 1, "points": 10, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 1, "points": 10, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 1, "points": 20, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Reviewed', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.applications VALUES (4, 3, 4, 'Saya tertarik bergabung sebagai Backend Developer dan siap berkomitmen sesuai jadwal tim.', 'Jawaban contoh untuk pertanyaan screening.', 80.00, '{"score": 80, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "1 dari 1 skill opsional dimiliki", "status": "ok"}, {"text": "Laravel Intermediate memenuhi minimum Intermediate", "status": "ok"}, {"text": "PostgreSQL Advanced memenuhi minimum Intermediate", "status": "ok"}, {"text": "Belum tersedia Rabu 19.00–21.00", "status": "missing"}, {"text": "Tersedia Sabtu 09.00–12.00", "status": "ok"}, {"text": "Tujuan berdekatan: Proyek dan Kompetisi", "status": "partial"}, {"text": "Mode berbeda (Online dan Hybrid), tetapi hybrid dapat menyesuaikan", "status": "partial"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0.5, "points": 5, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0.5, "points": 5, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0.5, "points": 10, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.applications VALUES (5, 4, 3, 'Saya tertarik bergabung sebagai Mobile Engineer dan siap berkomitmen sesuai jadwal tim.', NULL, 100.00, '{"score": 100, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "1 dari 1 skill opsional dimiliki", "status": "ok"}, {"text": "Flutter Advanced memenuhi minimum Advanced", "status": "ok"}, {"text": "Kotlin Intermediate memenuhi minimum Intermediate", "status": "ok"}, {"text": "Tersedia Selasa 19.00–21.00", "status": "ok"}, {"text": "Tujuan sama: Proyek", "status": "ok"}, {"text": "Mode sama: Online", "status": "ok"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 1, "points": 10, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 1, "points": 10, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 1, "points": 20, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Accepted', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.applications VALUES (6, 5, 4, 'Saya tertarik bergabung sebagai Backend and Database Engineer dan siap berkomitmen sesuai jadwal tim.', NULL, 69.83, '{"score": 69.83, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "1 dari 2 skill opsional dimiliki", "status": "partial"}, {"text": "Laravel Intermediate memenuhi minimum Intermediate", "status": "ok"}, {"text": "PostgreSQL Advanced memenuhi minimum Advanced", "status": "ok"}, {"text": "Belum tersedia Selasa 19.00–21.00", "status": "missing"}, {"text": "Tujuan sama: Proyek", "status": "ok"}, {"text": "Mode sama: Online", "status": "ok"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 1, "points": 10, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 1, "points": 10, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 0.9, "points": 31.5, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 0.6667, "points": 13.33, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.applications VALUES (7, 6, 10, 'Saya tertarik bergabung sebagai Peer Learner dan siap berkomitmen sesuai jadwal tim.', 'Jawaban contoh untuk pertanyaan screening.', 89.00, '{"score": 89, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Data Structures and Algorithms Beginner memenuhi minimum Beginner", "status": "ok"}, {"text": "Tersedia Selasa 19.00–21.00", "status": "ok"}, {"text": "Belum tersedia Sabtu 09.00–11.00", "status": "missing"}, {"text": "Tujuan sama: Belajar", "status": "ok"}, {"text": "Mode sama: Offline", "status": "ok"}, {"text": "Profil 80% lengkap, belum ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 1, "points": 10, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 1, "points": 10, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0.5, "points": 10, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 0.8, "points": 4, "weight": 5}}, "strict_unmet": false}', 'Accepted', '2026-11-18 18:51:36+07', '2026-11-18 18:51:36+07');
INSERT INTO public.applications VALUES (8, 6, 2, 'Saya tertarik bergabung sebagai Peer Learner dan siap berkomitmen sesuai jadwal tim.', 'Jawaban contoh untuk pertanyaan screening.', 20.00, '{"score": 20, "reasons": [{"text": "0 dari 1 skill wajib terpenuhi (belum: Data Structures and Algorithms)", "status": "missing"}, {"text": "Belum tersedia Selasa 19.00–21.00", "status": "missing"}, {"text": "Tersedia Sabtu 09.00–11.00", "status": "ok"}, {"text": "Tujuan berbeda: Kompetisi dan Belajar", "status": "missing"}, {"text": "Mode berbeda (Hybrid dan Offline), tetapi hybrid dapat menyesuaikan", "status": "partial"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0, "points": 0, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0.5, "points": 5, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 0, "points": 0, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0.5, "points": 10, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 0, "points": 0, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Withdrawn', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (9, 7, 7, 'Saya tertarik bergabung sebagai Peer Mentor dan siap berkomitmen sesuai jadwal tim.', 'Jawaban contoh untuk pertanyaan screening.', 60.00, '{"score": 60, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Data Structures and Algorithms Advanced memenuhi minimum Advanced", "status": "ok"}, {"text": "Belum tersedia Selasa 19.00–21.00", "status": "missing"}, {"text": "Belum tersedia Sabtu 09.00–11.00", "status": "missing"}, {"text": "Tujuan berbeda: Proyek dan Belajar", "status": "missing"}, {"text": "Mode tidak cocok: Online dan Offline", "status": "missing"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0, "points": 0, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0, "points": 0, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (10, 8, 8, 'Saya tertarik bergabung sebagai ML Researcher dan siap berkomitmen sesuai jadwal tim.', NULL, 38.00, '{"score": 38, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "0 dari 1 skill opsional dimiliki", "status": "missing"}, {"text": "Python Machine Learning Beginner, jauh di bawah minimum Advanced", "status": "missing"}, {"text": "Belum tersedia Selasa 16.00–18.00", "status": "missing"}, {"text": "Tujuan berbeda: Organisasi dan Riset", "status": "missing"}, {"text": "Mode berbeda (Offline dan Hybrid), tetapi hybrid dapat menyesuaikan", "status": "partial"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0, "points": 0, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0.5, "points": 5, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 0.8, "points": 28, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 0, "points": 0, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Rejected', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (11, 9, 5, 'Saya tertarik bergabung sebagai Security Analyst dan siap berkomitmen sesuai jadwal tim.', 'Jawaban contoh untuk pertanyaan screening.', 69.00, '{"score": 69, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Penetration Testing and Network Security Intermediate memenuhi minimum Intermediate", "status": "ok"}, {"text": "Belum tersedia Selasa 16.00–18.00", "status": "missing"}, {"text": "Tujuan berbeda: Kompetisi dan Riset", "status": "missing"}, {"text": "Mode sama: Hybrid", "status": "ok"}, {"text": "Profil 80% lengkap, belum ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0, "points": 0, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 1, "points": 10, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 0.8, "points": 4, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (12, 11, 11, 'Saya tertarik bergabung sebagai Frontend Developer dan siap berkomitmen sesuai jadwal tim.', NULL, 52.00, '{"score": 52, "reasons": [{"text": "0 dari 1 skill wajib terpenuhi (belum: Next.js)", "status": "missing"}, {"text": "1 dari 1 skill opsional dimiliki", "status": "ok"}, {"text": "React Intermediate memenuhi minimum Intermediate", "status": "ok"}, {"text": "Tersedia Rabu 19.00–21.00", "status": "ok"}, {"text": "Tujuan berdekatan: Kompetisi dan Proyek", "status": "partial"}, {"text": "Mode berbeda (Hybrid dan Online), tetapi hybrid dapat menyesuaikan", "status": "partial"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0.5, "points": 5, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0.5, "points": 5, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 0.2, "points": 7, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 1, "points": 20, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 0.5, "points": 10, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Rejected', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (13, 12, 2, 'Saya tertarik bergabung sebagai UI/UX Designer dan siap berkomitmen sesuai jadwal tim.', NULL, 90.00, '{"score": 90, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Figma Advanced memenuhi minimum Intermediate", "status": "ok"}, {"text": "Tersedia Rabu 19.00–21.00", "status": "ok"}, {"text": "Tujuan berdekatan: Kompetisi dan Proyek", "status": "partial"}, {"text": "Mode berbeda (Hybrid dan Online), tetapi hybrid dapat menyesuaikan", "status": "partial"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0.5, "points": 5, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0.5, "points": 5, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 1, "points": 20, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Reviewed', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (14, 12, 10, 'Saya tertarik bergabung sebagai UI/UX Designer dan siap berkomitmen sesuai jadwal tim.', NULL, 59.00, '{"score": 59, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Figma Intermediate memenuhi minimum Intermediate", "status": "ok"}, {"text": "Belum tersedia Rabu 19.00–21.00", "status": "missing"}, {"text": "Tujuan berbeda: Belajar dan Proyek", "status": "missing"}, {"text": "Mode tidak cocok: Offline dan Online", "status": "missing"}, {"text": "Profil 80% lengkap, belum ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0, "points": 0, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0, "points": 0, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 0.8, "points": 4, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (15, 13, 1, 'Saya tertarik bergabung sebagai DevOps Volunteer dan siap berkomitmen sesuai jadwal tim.', NULL, 55.00, '{"score": 55, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Docker and CI/CD Beginner, satu level di bawah minimum Intermediate", "status": "partial"}, {"text": "Belum tersedia Kamis 15.00–17.00", "status": "missing"}, {"text": "Tujuan berbeda: Kompetisi dan Organisasi", "status": "missing"}, {"text": "Mode berbeda (Hybrid dan Offline), tetapi hybrid dapat menyesuaikan", "status": "partial"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0, "points": 0, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0.5, "points": 5, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 0.5, "points": 10, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (16, 15, 11, 'Saya tertarik bergabung sebagai Backend Developer dan siap berkomitmen sesuai jadwal tim.', NULL, 100.00, '{"score": 100, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Laravel Advanced memenuhi minimum Intermediate", "status": "ok"}, {"text": "Tersedia Sabtu 09.00–12.00", "status": "ok"}, {"text": "Tujuan sama: Kompetisi", "status": "ok"}, {"text": "Mode sama: Hybrid", "status": "ok"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 1, "points": 10, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 1, "points": 10, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 1, "points": 20, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Accepted', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (17, 16, 7, 'Saya tertarik bergabung sebagai Frontend Developer dan siap berkomitmen sesuai jadwal tim.', NULL, 70.00, '{"score": 70, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Next.js Advanced memenuhi minimum Intermediate", "status": "ok"}, {"text": "Belum tersedia Sabtu 09.00–12.00", "status": "missing"}, {"text": "Tujuan berdekatan: Proyek dan Kompetisi", "status": "partial"}, {"text": "Mode berbeda (Online dan Hybrid), tetapi hybrid dapat menyesuaikan", "status": "partial"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0.5, "points": 5, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0.5, "points": 5, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Accepted', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (18, 19, 6, 'Saya tertarik bergabung sebagai Business Analyst dan siap berkomitmen sesuai jadwal tim.', NULL, 70.00, '{"score": 70, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Data Analysis Advanced memenuhi minimum Intermediate", "status": "ok"}, {"text": "Belum tersedia Sabtu 09.00–11.00", "status": "missing"}, {"text": "Tujuan berbeda: Riset dan Kompetisi", "status": "missing"}, {"text": "Mode sama: Online", "status": "ok"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0, "points": 0, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 1, "points": 10, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (19, 20, 9, 'Saya tertarik bergabung sebagai Presenter dan siap berkomitmen sesuai jadwal tim.', NULL, 95.00, '{"score": 95, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Public Speaking Advanced memenuhi minimum Advanced", "status": "ok"}, {"text": "Tersedia Sabtu 09.00–11.00", "status": "ok"}, {"text": "Tujuan sama: Kompetisi", "status": "ok"}, {"text": "Mode berbeda (Hybrid dan Online), tetapi hybrid dapat menyesuaikan", "status": "partial"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 1, "points": 10, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0.5, "points": 5, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 1, "points": 20, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Rejected', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (20, 21, 12, 'Saya tertarik bergabung sebagai Learner dan siap berkomitmen sesuai jadwal tim.', NULL, 69.00, '{"score": 69, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Python Machine Learning Beginner memenuhi minimum Beginner", "status": "ok"}, {"text": "Belum tersedia Minggu 09.00–11.00", "status": "missing"}, {"text": "Tujuan sama: Belajar", "status": "ok"}, {"text": "Mode tidak cocok: Offline dan Online", "status": "missing"}, {"text": "Profil 80% lengkap, belum ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 1, "points": 10, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 0, "points": 0, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 0, "points": 0, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 0.8, "points": 4, "weight": 5}}, "strict_unmet": false}', 'Pending', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');
INSERT INTO public.applications VALUES (21, 22, 6, 'Saya tertarik bergabung sebagai Mentor dan siap berkomitmen sesuai jadwal tim.', NULL, 95.00, '{"score": 95, "reasons": [{"text": "1 dari 1 skill wajib terpenuhi", "status": "ok"}, {"text": "Python Machine Learning Advanced memenuhi minimum Advanced", "status": "ok"}, {"text": "Tersedia Minggu 09.00–11.00", "status": "ok"}, {"text": "Tujuan berdekatan: Riset dan Belajar", "status": "partial"}, {"text": "Mode sama: Online", "status": "ok"}, {"text": "Profil 100% lengkap, ada portofolio", "status": "ok"}], "version": 1, "components": {"goal": {"label": "Kesamaan tujuan", "value": 0.5, "points": 5, "weight": 10}, "mode": {"label": "Mode kolaborasi", "value": 1, "points": 10, "weight": 10}, "skill": {"label": "Kecocokan skill", "value": 1, "points": 35, "weight": 35}, "schedule": {"label": "Kecocokan jadwal", "value": 1, "points": 20, "weight": 20}, "proficiency": {"label": "Level kemahiran", "value": 1, "points": 20, "weight": 20}, "completeness": {"label": "Kelengkapan profil", "value": 1, "points": 5, "weight": 5}}, "strict_unmet": false}', 'Accepted', '2026-11-18 18:51:37+07', '2026-11-18 18:51:37+07');


--
-- Data for Name: availability; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.availability VALUES (1, 1, 3, '19:00:00', '22:00:00');
INSERT INTO public.availability VALUES (2, 1, 6, '08:00:00', '13:00:00');
INSERT INTO public.availability VALUES (3, 2, 3, '18:00:00', '22:00:00');
INSERT INTO public.availability VALUES (4, 2, 6, '08:00:00', '15:00:00');
INSERT INTO public.availability VALUES (5, 2, 7, '13:00:00', '17:00:00');
INSERT INTO public.availability VALUES (6, 3, 2, '19:00:00', '22:00:00');
INSERT INTO public.availability VALUES (7, 3, 4, '19:00:00', '22:00:00');
INSERT INTO public.availability VALUES (8, 3, 6, '09:00:00', '12:00:00');
INSERT INTO public.availability VALUES (9, 4, 1, '19:00:00', '21:00:00');
INSERT INTO public.availability VALUES (10, 4, 6, '08:00:00', '12:00:00');
INSERT INTO public.availability VALUES (11, 5, 5, '13:00:00', '17:00:00');
INSERT INTO public.availability VALUES (12, 5, 6, '09:00:00', '12:00:00');
INSERT INTO public.availability VALUES (13, 6, 2, '16:00:00', '20:00:00');
INSERT INTO public.availability VALUES (14, 6, 7, '09:00:00', '12:00:00');
INSERT INTO public.availability VALUES (15, 7, 1, '19:00:00', '22:00:00');
INSERT INTO public.availability VALUES (16, 7, 3, '19:00:00', '22:00:00');
INSERT INTO public.availability VALUES (17, 7, 6, '13:00:00', '17:00:00');
INSERT INTO public.availability VALUES (18, 8, 4, '15:00:00', '18:00:00');
INSERT INTO public.availability VALUES (19, 8, 6, '08:00:00', '11:00:00');
INSERT INTO public.availability VALUES (20, 9, 3, '19:00:00', '21:00:00');
INSERT INTO public.availability VALUES (21, 9, 6, '09:00:00', '12:00:00');
INSERT INTO public.availability VALUES (22, 10, 2, '19:00:00', '21:00:00');
INSERT INTO public.availability VALUES (23, 10, 6, '10:00:00', '12:00:00');
INSERT INTO public.availability VALUES (24, 11, 3, '19:00:00', '22:00:00');
INSERT INTO public.availability VALUES (25, 11, 6, '08:00:00', '12:00:00');
INSERT INTO public.availability VALUES (26, 12, 2, '19:00:00', '21:00:00');
INSERT INTO public.availability VALUES (27, 12, 4, '19:00:00', '21:00:00');
INSERT INTO public.availability VALUES (28, 12, 6, '09:00:00', '12:00:00');


--
-- Data for Name: campaign_meeting_slots; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.campaign_meeting_slots VALUES (1, 1, 3, '19:00:00', '21:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (2, 1, 6, '09:00:00', '12:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (3, 2, 2, '19:00:00', '21:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (4, 3, 2, '19:00:00', '21:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (5, 3, 6, '09:00:00', '11:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (6, 4, 2, '16:00:00', '18:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (7, 5, 3, '19:00:00', '21:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (8, 6, 4, '15:00:00', '17:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (9, 7, 6, '09:00:00', '12:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (10, 9, 6, '09:00:00', '11:00:00');
INSERT INTO public.campaign_meeting_slots VALUES (11, 10, 7, '09:00:00', '11:00:00');


--
-- Data for Name: skills; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.skills VALUES (1, 'Laravel', 'Backend');
INSERT INTO public.skills VALUES (2, 'Node.js', 'Backend');
INSERT INTO public.skills VALUES (3, 'PostgreSQL', 'Database');
INSERT INTO public.skills VALUES (4, 'Flutter', 'Mobile');
INSERT INTO public.skills VALUES (5, 'Kotlin', 'Mobile');
INSERT INTO public.skills VALUES (6, 'Next.js', 'Frontend');
INSERT INTO public.skills VALUES (7, 'React', 'Frontend');
INSERT INTO public.skills VALUES (8, 'Figma', 'Design');
INSERT INTO public.skills VALUES (9, 'UI Research', 'Design');
INSERT INTO public.skills VALUES (10, 'Pitching and Business Model Canvas', 'Business');
INSERT INTO public.skills VALUES (11, 'Public Speaking', 'Business');
INSERT INTO public.skills VALUES (12, 'Copywriting', 'Business');
INSERT INTO public.skills VALUES (13, 'Project Management', 'Business');
INSERT INTO public.skills VALUES (14, 'Python Machine Learning', 'Data');
INSERT INTO public.skills VALUES (15, 'Data Analysis', 'Data');
INSERT INTO public.skills VALUES (16, 'Docker and CI/CD', 'DevOps');
INSERT INTO public.skills VALUES (17, 'Penetration Testing and Network Security', 'Security');
INSERT INTO public.skills VALUES (18, 'Data Structures and Algorithms', 'Computer Science');


--
-- Data for Name: campaign_role_skills; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.campaign_role_skills VALUES (1, 8, 'Advanced', true);
INSERT INTO public.campaign_role_skills VALUES (1, 9, 'Intermediate', false);
INSERT INTO public.campaign_role_skills VALUES (2, 10, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (2, 11, 'Intermediate', false);
INSERT INTO public.campaign_role_skills VALUES (3, 1, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (3, 3, 'Intermediate', false);
INSERT INTO public.campaign_role_skills VALUES (4, 4, 'Advanced', true);
INSERT INTO public.campaign_role_skills VALUES (4, 5, 'Intermediate', false);
INSERT INTO public.campaign_role_skills VALUES (5, 3, 'Advanced', true);
INSERT INTO public.campaign_role_skills VALUES (5, 1, 'Intermediate', false);
INSERT INTO public.campaign_role_skills VALUES (5, 2, 'Intermediate', false);
INSERT INTO public.campaign_role_skills VALUES (6, 18, 'Beginner', true);
INSERT INTO public.campaign_role_skills VALUES (7, 18, 'Advanced', true);
INSERT INTO public.campaign_role_skills VALUES (8, 14, 'Advanced', true);
INSERT INTO public.campaign_role_skills VALUES (8, 15, 'Intermediate', false);
INSERT INTO public.campaign_role_skills VALUES (9, 17, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (10, 15, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (11, 6, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (11, 7, 'Intermediate', false);
INSERT INTO public.campaign_role_skills VALUES (12, 8, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (13, 16, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (14, 12, 'Beginner', true);
INSERT INTO public.campaign_role_skills VALUES (15, 1, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (16, 6, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (17, 4, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (18, 1, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (19, 15, 'Intermediate', true);
INSERT INTO public.campaign_role_skills VALUES (20, 11, 'Advanced', true);
INSERT INTO public.campaign_role_skills VALUES (21, 14, 'Beginner', true);
INSERT INTO public.campaign_role_skills VALUES (22, 14, 'Advanced', true);


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.notifications VALUES (1, 3, 'application_accepted', 'Selamat! Lamaran Anda sebagai Mobile Engineer di "Inkubasi Startup Logistik Kampus" diterima.', 'application', 5, NULL, '2026-11-18 18:51:36+07');
INSERT INTO public.notifications VALUES (2, 10, 'application_accepted', 'Selamat! Lamaran Anda sebagai Peer Learner di "Study Group Struktur Data" diterima.', 'application', 7, NULL, '2026-11-18 18:51:37+07');
INSERT INTO public.notifications VALUES (3, 11, 'application_accepted', 'Selamat! Lamaran Anda sebagai Backend Developer di "Hackathon Smart Campus" diterima.', 'application', 16, NULL, '2026-11-18 18:51:37+07');
INSERT INTO public.notifications VALUES (4, 7, 'application_accepted', 'Selamat! Lamaran Anda sebagai Frontend Developer di "Hackathon Smart Campus" diterima.', 'application', 17, NULL, '2026-11-18 18:51:37+07');
INSERT INTO public.notifications VALUES (5, 6, 'application_accepted', 'Selamat! Lamaran Anda sebagai Mentor di "Kelompok Belajar Machine Learning" diterima.', 'application', 21, NULL, '2026-11-18 18:51:37+07');


--
-- Data for Name: portfolios; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.portfolios VALUES (1, 1, 'API Presensi Kampus', 'REST API Laravel untuk presensi berbasis QR.', 'https://github.com/example/presensi-api', '2025-06-10', '2026-11-18 18:51:34+07');
INSERT INTO public.portfolios VALUES (2, 2, 'Redesign Aplikasi Perpustakaan', 'Studi kasus UX: riset, wireframe, dan prototype high-fidelity.', 'https://www.figma.com/community/file/000000000000', '2025-09-01', '2026-11-18 18:51:34+07');
INSERT INTO public.portfolios VALUES (3, 2, 'Design System Kampus', 'Komponen UI dan design tokens untuk website himpunan.', 'https://www.behance.net/gallery/000000/design-system', '2025-03-15', '2026-11-18 18:51:34+07');
INSERT INTO public.portfolios VALUES (4, 3, 'Aplikasi Antrian Klinik', 'Aplikasi Flutter dengan notifikasi real-time.', 'https://github.com/example/antrian-klinik', '2025-01-20', '2026-11-18 18:51:35+07');
INSERT INTO public.portfolios VALUES (5, 4, 'Skema Data E-Commerce', 'Desain skema PostgreSQL 3NF beserta indexing.', 'https://github.com/example/ecommerce-schema', '2025-05-05', '2026-11-18 18:51:35+07');
INSERT INTO public.portfolios VALUES (6, 6, 'Klasifikasi Sentimen Ulasan', 'Model IndoBERT untuk ulasan aplikasi.', 'https://github.com/example/sentimen-indobert', '2025-07-12', '2026-11-18 18:51:35+07');
INSERT INTO public.portfolios VALUES (7, 7, 'Dashboard Nilai Mahasiswa', 'Dashboard Next.js dengan grafik interaktif.', 'https://github.com/example/dashboard-nilai', '2025-08-08', '2026-11-18 18:51:35+07');
INSERT INTO public.portfolios VALUES (8, 8, 'Pipeline CI Website Himpunan', 'GitHub Actions + Docker untuk deployment otomatis.', 'https://github.com/example/ci-himpunan', '2025-02-02', '2026-11-18 18:51:36+07');
INSERT INTO public.portfolios VALUES (9, 9, 'Pitch Deck Agritech', 'Deck finalis kompetisi bisnis nasional.', 'https://drive.google.com/file/d/example/view', '2025-04-18', '2026-11-18 18:51:36+07');
INSERT INTO public.portfolios VALUES (10, 11, 'Sistem Peminjaman Lab', 'Aplikasi Laravel + React untuk peminjaman alat lab.', 'https://github.com/example/peminjaman-lab', '2025-06-30', '2026-11-18 18:51:36+07');


--
-- Data for Name: teams; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.teams VALUES (1, 2, 'Inkubasi Startup Logistik Kampus', NULL, NULL, NULL, NULL, '2026-11-18 18:51:36+07');
INSERT INTO public.teams VALUES (2, 3, 'Study Group Struktur Data', NULL, NULL, NULL, NULL, '2026-11-18 18:51:37+07');
INSERT INTO public.teams VALUES (3, 7, 'Hackathon Smart Campus', 'https://discord.gg/example-smartcampus', 'https://github.com/example/smart-campus-hackathon', 'https://trello.com/b/example/smart-campus', '2026-11-21 02:00:00+07', '2026-11-18 18:51:37+07');
INSERT INTO public.teams VALUES (4, 10, 'Kelompok Belajar Machine Learning', NULL, NULL, NULL, NULL, '2026-11-18 18:51:37+07');


--
-- Data for Name: team_members; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.team_members VALUES (1, 9, NULL, '2026-11-18 18:51:36+07');
INSERT INTO public.team_members VALUES (1, 3, 4, '2026-11-18 18:51:36+07');
INSERT INTO public.team_members VALUES (2, 12, NULL, '2026-11-18 18:51:37+07');
INSERT INTO public.team_members VALUES (2, 10, 6, '2026-11-18 18:51:37+07');
INSERT INTO public.team_members VALUES (3, 5, NULL, '2026-11-18 18:51:37+07');
INSERT INTO public.team_members VALUES (3, 11, 15, '2026-11-18 18:51:37+07');
INSERT INTO public.team_members VALUES (3, 7, 16, '2026-11-18 18:51:37+07');
INSERT INTO public.team_members VALUES (4, 10, NULL, '2026-11-18 18:51:37+07');
INSERT INTO public.team_members VALUES (4, 6, 22, '2026-11-18 18:51:37+07');


--
-- Data for Name: user_skills; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.user_skills VALUES (1, 1, 'Advanced');
INSERT INTO public.user_skills VALUES (1, 3, 'Intermediate');
INSERT INTO public.user_skills VALUES (1, 16, 'Beginner');
INSERT INTO public.user_skills VALUES (2, 8, 'Advanced');
INSERT INTO public.user_skills VALUES (2, 9, 'Intermediate');
INSERT INTO public.user_skills VALUES (2, 11, 'Beginner');
INSERT INTO public.user_skills VALUES (3, 4, 'Advanced');
INSERT INTO public.user_skills VALUES (3, 5, 'Intermediate');
INSERT INTO public.user_skills VALUES (3, 8, 'Beginner');
INSERT INTO public.user_skills VALUES (4, 3, 'Advanced');
INSERT INTO public.user_skills VALUES (4, 1, 'Intermediate');
INSERT INTO public.user_skills VALUES (4, 15, 'Intermediate');
INSERT INTO public.user_skills VALUES (5, 17, 'Intermediate');
INSERT INTO public.user_skills VALUES (5, 2, 'Beginner');
INSERT INTO public.user_skills VALUES (5, 16, 'Intermediate');
INSERT INTO public.user_skills VALUES (6, 14, 'Advanced');
INSERT INTO public.user_skills VALUES (6, 15, 'Advanced');
INSERT INTO public.user_skills VALUES (6, 11, 'Intermediate');
INSERT INTO public.user_skills VALUES (7, 6, 'Advanced');
INSERT INTO public.user_skills VALUES (7, 7, 'Advanced');
INSERT INTO public.user_skills VALUES (7, 18, 'Advanced');
INSERT INTO public.user_skills VALUES (8, 16, 'Advanced');
INSERT INTO public.user_skills VALUES (8, 14, 'Beginner');
INSERT INTO public.user_skills VALUES (8, 1, 'Beginner');
INSERT INTO public.user_skills VALUES (9, 10, 'Advanced');
INSERT INTO public.user_skills VALUES (9, 11, 'Advanced');
INSERT INTO public.user_skills VALUES (9, 13, 'Intermediate');
INSERT INTO public.user_skills VALUES (10, 8, 'Intermediate');
INSERT INTO public.user_skills VALUES (10, 12, 'Intermediate');
INSERT INTO public.user_skills VALUES (10, 18, 'Beginner');
INSERT INTO public.user_skills VALUES (11, 1, 'Advanced');
INSERT INTO public.user_skills VALUES (11, 3, 'Intermediate');
INSERT INTO public.user_skills VALUES (11, 7, 'Intermediate');
INSERT INTO public.user_skills VALUES (12, 18, 'Beginner');
INSERT INTO public.user_skills VALUES (12, 14, 'Beginner');


--
-- Name: applications_application_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.applications_application_id_seq', 21, true);


--
-- Name: availability_availability_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.availability_availability_id_seq', 28, true);


--
-- Name: campaign_meeting_slots_slot_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.campaign_meeting_slots_slot_id_seq', 11, true);


--
-- Name: campaign_roles_role_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.campaign_roles_role_id_seq', 22, true);


--
-- Name: campaigns_campaign_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.campaigns_campaign_id_seq', 10, true);


--
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.migrations_id_seq', 6, true);


--
-- Name: notifications_notification_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_notification_id_seq', 5, true);


--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.personal_access_tokens_id_seq', 1, false);


--
-- Name: portfolios_portfolio_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.portfolios_portfolio_id_seq', 10, true);


--
-- Name: skills_skill_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.skills_skill_id_seq', 18, true);


--
-- Name: teams_team_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.teams_team_id_seq', 4, true);


--
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_user_id_seq', 12, true);


--
-- PostgreSQL database dump complete
--

\unrestrict yZ96P1cBe6SBfgLfJeXJAv4rytr5BipHcfLNLe9oBzZOCq0FluVmtRaSl01Ztnj

