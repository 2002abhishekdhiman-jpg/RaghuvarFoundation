<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ActivityLogger
{
    public function log(
        ?int $userId,
        string $action,
        string $module,
        ?string $subjectType = null,
        ?int $subjectId = null,
        ?string $description = null
    ): void {
        ActivityLog::create([
            'user_id' => $userId,
            'action' => $action,
            'module' => $module,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'description' => $description,
            'ip_address' => request()?->ip(),
            'user_agent' => (string) request()?->userAgent(),
        ]);
    }

    public function logAuth(string $action, string $description): void
    {
        $this->log(
            Auth::id(),
            $action,
            'auth',
            null,
            null,
            $description
        );
    }
}
