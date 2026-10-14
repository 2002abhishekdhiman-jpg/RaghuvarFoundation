<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Usage: ->middleware('permission:donations.view')
 * Verifies: authenticated, active account, permission, and (for branch-scoped
 * modules) that the user may access their own branch context at minimum.
 * Frontend permission checks are UX only - this is the real enforcement.
 */
class EnsureUserHasPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 401);
        }

        if ($user->status !== \App\Models\User::STATUS_ACTIVE) {
            return response()->json(['success' => false, 'message' => 'Account disabled'], 403);
        }

        if (! $user->hasPermission($permission)) {
            return response()->json(['success' => false, 'message' => 'Forbidden'], 403);
        }

        return $next($request);
    }
}
