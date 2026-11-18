<?php

/*
 * Worker untuk AcceptRaceTest: dijalankan sebagai proses PHP terpisah lewat proc_open.
 * Semua worker menunggu sampai waktu mulai yang sama, lalu menerima satu lamaran,
 * sehingga transaksi accept benar-benar berjalan bersamaan di PostgreSQL.
 *
 * Argumen: <creator_id> <application_id> <waktu_mulai_unix_float>
 */

use App\Models\Application;
use App\Models\User;
use App\Services\ReviewService;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Validation\ValidationException;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

[, $creatorId, $applicationId, $startAt] = $argv;

$creator = User::findOrFail((int) $creatorId);
$application = Application::findOrFail((int) $applicationId);

while (microtime(true) < (float) $startAt) {
    usleep(200);
}

try {
    app(ReviewService::class)->accept($creator, $application);
    echo 'accepted';
} catch (ValidationException $e) {
    echo 'refused: '.collect($e->errors())->flatten()->first();
}
