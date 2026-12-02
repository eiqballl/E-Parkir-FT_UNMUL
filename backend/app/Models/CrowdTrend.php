<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CrowdTrend extends Model
{
    protected $fillable = [
        'parking_area_id',
        'day_code',
        'hour',
        'axis_label',
        'occupancy_pct',
        'quietest_hint',
    ];

    protected function casts(): array
    {
        return [
            'occupancy_pct' => 'integer',
        ];
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(ParkingArea::class, 'parking_area_id');
    }
}
