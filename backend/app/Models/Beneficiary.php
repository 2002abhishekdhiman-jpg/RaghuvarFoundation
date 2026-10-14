<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Beneficiary extends Model
{
    use HasFactory;

    protected $table = 'beneficiaries';

    protected $fillable = [
        'name', 'type', 'gender', 'dob', 'phone', 'address', 'city', 'state',
        'program', 'status', 'notes', 'branch_id', 'assigned_to',
    ];

    protected $guarded = [];

    /** Beneficiary data is sensitive - hide PII from any accidental serialization. */
    protected $hidden = ['phone', 'address', 'notes', 'dob'];
}
