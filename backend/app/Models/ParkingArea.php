<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ParkingArea extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'short_name',
        'building_id',
        'vehicle',
        'vehicle_label',
        'block_label',
        'entry_label',
        'available_slots',
        'total_slots',
    ];

    protected function casts(): array
    {
        return [
            'available_slots' => 'integer',
            'total_slots' => 'integer',
        ];
    }

    public function slots(): HasMany
    {
        return $this->hasMany(ParkingSlot::class);
    }

    public function trends(): HasMany
    {
        return $this->hasMany(CrowdTrend::class);
    }

    public function getComputedStatusAttribute(): string
    {
        if ($this->available_slots <= 0) {
            return 'Penuh';
        }

        if ($this->total_slots > 0 && ($this->available_slots / $this->total_slots) <= 0.25) {
            return 'Hampir Penuh';
        }

        return 'Tersedia';
    }
}
