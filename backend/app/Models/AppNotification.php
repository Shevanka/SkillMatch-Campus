<?php

namespace App\Models;

use App\Models\Concerns\StoresUtcTimestamps;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Notifikasi in-app (tabel notifications, PRD 11.4). Dinamai AppNotification agar tidak bentrok dengan Laravel Notification. */
class AppNotification extends Model
{
    use StoresUtcTimestamps;

    protected $table = 'notifications';

    protected $primaryKey = 'notification_id';

    const UPDATED_AT = null;

    protected $fillable = ['user_id', 'type', 'message', 'related_entity_type', 'related_entity_id', 'read_at'];

    protected function casts(): array
    {
        return ['read_at' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
