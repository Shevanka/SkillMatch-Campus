<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

/**
 * Dipanggil saat container produksi start. Mengisi data demo hanya bila database masih kosong,
 * sehingga restart atau redeploy tidak menimpa data yang dibuat pengguna.
 */
class SeedDemoIfEmpty extends Command
{
    protected $signature = 'app:seed-demo-if-empty';

    protected $description = 'Isi data demo (akun, campaign, lamaran) hanya bila belum ada pengguna.';

    public function handle(): int
    {
        if (User::query()->exists()) {
            $this->info('Data sudah ada, seeding dilewati.');

            return self::SUCCESS;
        }

        $this->call('db:seed', ['--force' => true]);
        $this->info('Data demo berhasil diisi.');

        return self::SUCCESS;
    }
}
