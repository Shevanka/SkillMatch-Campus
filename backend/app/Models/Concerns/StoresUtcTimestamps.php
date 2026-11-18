<?php

namespace App\Models\Concerns;

/**
 * Eloquent menulis tanggal sebagai "Y-m-d H:i:s" tanpa offset. Nilai dari input ber-offset
 * (mis. 19:00+07:00) akan tersimpan sebagai 19:00 UTC. Trait ini mengonversi ke UTC dulu,
 * sehingga kolom timestamptz selalu menyimpan instant yang benar.
 */
trait StoresUtcTimestamps
{
    public function fromDateTime($value)
    {
        return empty($value) ? $value : $this->asDateTime($value)->copy()->utc()->format($this->getDateFormat());
    }
}
