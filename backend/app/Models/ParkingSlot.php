<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ParkingSlot extends Model
{
    protected $fillable = [
        'parking_area_id',
        'code',
        'occupied',
    ];

    protected function casts(): array
    {
        return [
            'occupied' => 'boolean',
        ];
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(ParkingArea::class, 'parking_area_id');
    }
}
