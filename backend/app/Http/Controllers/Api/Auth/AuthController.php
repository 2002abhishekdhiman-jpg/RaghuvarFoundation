<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function __construct(private readonly ActivityLogger $logger)
    {
    }

    /**
     * POST /api/v1/auth/login
     * Flow: validate -> check status -> check role -> load relations -> session/token.
     */
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ]);

        $user = User::with(['role', 'branch'])->where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid credentials.'],
            ]);
        }

        // Disabled accounts can never log in.
        if ($user->status !== User::STATUS_ACTIVE) {
            $this->logger->log(null, 'login_blocked', 'auth', User::class, $user->id, 'Disabled account attempted login');
            return response()->json(['success' => false, 'message' => 'Account disabled'], 403);
        }

        // Only back-office roles may authenticate through this endpoint.
        $roleSlug = $user->role?->slug;
        if (! in_array($roleSlug, ['super-admin', 'admin', 'staff'], true)) {
            return response()->json(['success' => false, 'message' => 'Forbidden'], 403);
        }

        // Session-based Sanctum auth (SPA cookie flow), with optional API token.
        Auth::guard('web')->login($user, (bool) ($credentials['remember'] ?? false));
        $request->session()->regenerate();
        $token = $user->createToken('admin-session')->plainTextToken;

        $user->forceFill(['last_login_at' => now()])->save();

        $this->logger->log($user->id, 'login', 'auth', null, null, 'Admin logged in');

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data' => [
                'token' => $token,
                'user' => $this->userPayload($user),
            ],
        ]);
    }

    /** GET /api/v1/auth/me */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load(['role', 'branch']);

        return response()->json([
            'success' => true,
            'message' => 'Success',
            'data' => $this->userPayload($user),
        ]);
    }

    /** POST /api/v1/auth/logout */
    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();

        $this->logger->log($user->id, 'logout', 'auth', null, null, 'Admin logged out');

        // With SPA cookie auth the "current token" is a TransientToken
        // (session-bound, nothing persisted) — only real personal access
        // tokens stored in DB can be revoked.
        $token = $user->currentAccessToken();
        if ($token instanceof \Laravel\Sanctum\PersonalAccessToken) {
            $token->delete();
        }
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['success' => true, 'message' => 'Logged out']);
    }

    /** POST /api/v1/auth/forgot-password */
    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate(['email' => ['required', 'email']]);

        $status = Password::sendResetLink($request->only('email'));

        // Do not reveal whether the account exists.
        return response()->json([
            'success' => true,
            'message' => 'If the email exists, a reset link has been sent.',
        ]);
    }

    /** POST /api/v1/auth/reset-password */
    public function resetPassword(Request $request): JsonResponse
    {
        $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:10', 'confirmed'],
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => [__($status)],
            ]);
        }

        $this->logger->log(null, 'password_reset', 'auth', User::class, null, 'Password reset completed');

        return response()->json(['success' => true, 'message' => 'Password has been reset.']);
    }

    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'status' => $user->status,
            'branch' => $user->branch?->only(['id', 'name', 'code']),
            'role' => $user->role?->only(['id', 'name', 'slug']),
            'data_scope' => $user->data_scope,
            'permissions' => $user->permissionSlugs(),
            'is_super_admin' => $user->isSuperAdmin(),
        ];
    }
}
