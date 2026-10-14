<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    use HasFactory;

    public const TYPE_ANNUAL_REPORT = 'annual_report';
    public const TYPE_FINANCIAL_REPORT = 'financial_report';
    public const TYPE_REGISTRATION = 'registration';
    public const TYPE_CERTIFICATE = 'certificate';
    public const TYPE_POLICY = 'policy';
    public const TYPE_IMPACT_REPORT = 'impact_report';
    public const TYPE_OTHER = 'other';

    protected $fillable = ['title', 'type', 'file_path', 'description', 'year', 'status', 'uploaded_by'];
}
