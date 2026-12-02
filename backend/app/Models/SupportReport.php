<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SupportReport extends Model
{
    protected $fillable = [
        'nim',
        'topic',
        'message',
        'status',
    ];
}
