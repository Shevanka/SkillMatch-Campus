<?php

namespace App\Models;

use App\Models\Concerns\StoresUtcTimestamps;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Portfolio extends Model
{
    use StoresUtcTimestamps;

    protected $primaryKey = 'portfolio_id';

    const UPDATED_AT = null;

    protected $fillable = ['user_id', 'title', 'description', 'project_url', 'project_date'];

    protected function casts(): array
    {
        return ['project_date' => 'date:Y-m-d'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
