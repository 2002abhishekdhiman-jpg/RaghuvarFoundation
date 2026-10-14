<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Campaign;
use App\Models\Donation;
use App\Models\Fundraiser;
use App\Models\SupportRequest;
use App\Models\User;
use App\Models\Event;
use App\Models\Volunteer;
use App\Support\DashboardCache;
use App\Support\DonationScope;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /** Aggregate query ek hi round-trip — 6 alag count/sum queries nahi. */
    private function donationTotals(User $user): array
    {
        $row = DonationScope::apply(Donation::query(), $user)
            ->where('payment_status', Donation::STATUS_SUCCESS)
            ->selectRaw("
                COUNT(*) as total,
                COALESCE(SUM(amount), 0) as total_amount,
                COALESCE(SUM(CASE WHEN created_at >= ? THEN amount ELSE 0 END), 0) as this_month_amount,
                COALESCE(SUM(CASE WHEN donation_type = 'one_time' THEN 1 ELSE 0 END), 0) as one_time,
                COALESCE(SUM(CASE WHEN donation_type = 'monthly' THEN 1 ELSE 0 END), 0) as monthly
            ", [now()->startOfMonth()])
            ->first();

        return [
            'total' => (int) ($row->total ?? 0),
            'total_amount' => (float) ($row->total_amount ?? 0),
            'this_month_amount' => (float) ($row->this_month_amount ?? 0),
            'one_time' => (int) ($row->one_time ?? 0),
            'monthly' => (int) ($row->monthly ?? 0),
            'trend' => $this->monthlyTrend($user),
        ];
    }

    /**
     * GET /api/v1/admin/dashboard
     * Permission-aware + data-scope aware. 120s versioned cache.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $cacheKey = DashboardCache::key('index', $user->id);

        $payload = Cache::remember($cacheKey, 120, function () use ($user) {
            $payload = [
                'user' => [
                    'name' => $user->name,
                    'role' => $user->role?->name,
                    'branch' => $user->branch?->name,
                    'data_scope' => $user->data_scope,
                ],
            ];

            if ($user->hasPermission('donations.view')) {
                $payload['donations'] = $this->donationTotals($user);

                // Super admin (ya jiske paas view hai) — kaun donate kar raha hai
                $payload['recent_donations'] = DonationScope::apply(Donation::query(), $user)
                    ->with(['cause:id,title'])
                    ->latest('created_at')
                    ->limit(6)
                    ->get(['id', 'donation_number', 'donor_name', 'donor_email', 'amount', 'donation_type', 'payment_status', 'cause_id', 'created_at'])
                    ->map(fn ($d) => [
                        'id' => $d->id,
                        'donation_number' => $d->donation_number,
                        'donor_name' => $d->donor_name,
                        'donor_email' => $d->donor_email,
                        'amount' => (float) $d->amount,
                        'donation_type' => $d->donation_type,
                        'payment_status' => $d->payment_status,
                        'cause' => $d->cause?->title,
                        'created_at' => $d->created_at->toIso8601String(),
                    ]);
            }

            if ($user->hasPermission('campaigns.view')) {
                $payload['campaigns'] = [
                    'active' => Campaign::where('status', 'published')->count(),
                    'featured' => Campaign::where('is_featured', true)->count(),
                    'performance' => Campaign::where('status', 'published')
                        ->orderByDesc('raised_amount')
                        ->limit(5)
                        ->get(['id', 'title', 'goal_amount', 'raised_amount']),
                ];
            }

            if ($user->hasPermission('volunteers.view')) {
                $payload['volunteers'] = [
                    'total' => Volunteer::count(),
                    'pending' => Volunteer::where('status', 'pending')->count(),
                ];
            }

            if ($user->hasPermission('fundraisers.view')) {
                $payload['fundraisers_pending'] = Fundraiser::where('approval_status', 'pending')->count();
            }

            if ($user->hasPermission('support_requests.view')) {
                $payload['support_requests_pending'] = SupportRequest::where('status', 'pending')->count();

                // Contact form submissions — kisne form bhara wo sab
                $payload['contact_messages_new'] = \App\Models\ContactMessage::where('status', 'new')->count();
                $payload['recent_contact_messages'] = \App\Models\ContactMessage::latest('created_at')
                    ->limit(5)
                    ->get(['id', 'name', 'email', 'phone', 'subject', 'status', 'created_at'])
                    ->map(fn ($m) => [
                        'id' => $m->id,
                        'name' => $m->name,
                        'email' => $m->email,
                        'phone' => $m->phone,
                        'subject' => $m->subject,
                        'status' => $m->status,
                        'created_at' => $m->created_at->toIso8601String(),
                    ]);
            }

            if ($user->hasPermission('events.view')) {
                $payload['upcoming_events'] = Event::where('status', 'published')
                    ->where('start_at', '>=', now())
                    ->orderBy('start_at')
                    ->limit(5)
                    ->get(['id', 'title', 'start_at', 'venue']);
            }

            if ($user->hasPermission('activity_logs.view')) {
                $payload['recent_activity'] = ActivityLog::with('user:id,name')
                    ->latest('created_at')
                    ->limit(8)
                    ->get(['id', 'user_id', 'action', 'module', 'description', 'created_at']);
            }

            return $payload;
        });

        // ETag: client ko dobara body bhejne ki zaroorat nahi
        $etag = md5(json_encode($payload));
        if ($request->headers->get('If-None-Match') === "\"{$etag}\"") {
            return response(null, 304)->header('ETag', "\"{$etag}\"");
        }

        return response()
            ->json(['success' => true, 'message' => 'Success', 'data' => $payload])
            ->header('ETag', "\"{$etag}\"")
            ->header('Cache-Control', 'private, max-age=0, must-revalidate');
    }

    /** Scoped + zero-filled 12-month trend (pehle scope leak tha). */
    private function monthlyTrend(User $user): array
    {
        $start = now()->subMonths(11)->startOfMonth();
        $isSqlite = DB::connection()->getDriverName() === 'sqlite';
        $ymExpr = $isSqlite
            ? "strftime('%Y-%m', donations.created_at)"
            : "DATE_FORMAT(donations.created_at, '%Y-%m')";

        $rows = DonationScope::apply(Donation::query(), $user)
            ->where('payment_status', Donation::STATUS_SUCCESS)
            ->where('created_at', '>=', $start)
            ->selectRaw("{$ymExpr} as ym, SUM(amount) as total, COUNT(*) as cnt")
            ->groupBy('ym')
            ->orderBy('ym')
            ->get()
            ->keyBy('ym');

        $trend = [];
        for ($i = 0; $i < 12; $i++) {
            $ym = $start->copy()->addMonths($i)->format('Y-m');
            $row = $rows->get($ym);
            $trend[] = [
                'month' => $ym,
                'total' => $row ? (float) $row->total : 0.0,
                'count' => $row ? (int) $row->cnt : 0,
            ];
        }

        return $trend;
    }

    /**
     * GET /api/v1/admin/dashboard/donations-overview
     * Interactive donation graph ke liye: range + grouping + compare,
     * sirf payment_status = success, wahi data-scope filter, zero-filled buckets.
     */
    public function donationsOverview(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'range' => ['nullable', 'in:7d,30d,90d,12m,ytd,all,custom'],
            'from' => ['nullable', 'date_format:Y-m-d', 'required_if:range,custom'],
            'to' => ['nullable', 'date_format:Y-m-d', 'required_if:range,custom'],
            'group' => ['nullable', 'in:day,week,month'],
            'cause_id' => ['nullable', 'integer', 'exists:causes,id'],
            'campaign_id' => ['nullable', 'integer', 'exists:campaigns,id'],
            'compare' => ['nullable', 'in:0,1'],
        ]);

        $range = $validated['range'] ?? '30d';
        $compare = ($validated['compare'] ?? '0') === '1';

        [$from, $to] = $this->resolveRange($range, $validated['from'] ?? null, $validated['to'] ?? null);
        $group = $validated['group'] ?? $this->autoGroup($from, $to);

        $params = http_build_query(array_merge($validated, ['range' => $range, 'group' => $group, 'compare' => $compare ? 1 : 0]));
        $cacheKey = sprintf('dash:v%d:donov:u%d:%s', DashboardCache::version(), $user->id, md5($params));

        $data = Cache::remember($cacheKey, 120, function () use ($user, $from, $to, $group, $compare, $validated) {
            $base = fn () => DonationScope::apply(Donation::query(), $user)
                ->where('donations.payment_status', Donation::STATUS_SUCCESS)
                ->when(! empty($validated['cause_id']), fn ($q) => $q->where('donations.cause_id', $validated['cause_id']))
                ->when(! empty($validated['campaign_id']), fn ($q) => $q->where('donations.campaign_id', $validated['campaign_id']));

            // ---- Main period aggregates ----
            $summaryRow = (clone $base())
                ->whereBetween('created_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()])
                ->selectRaw("
                    COUNT(*) as total_count,
                    COALESCE(SUM(amount), 0) as total_amount,
                    COALESCE(AVG(amount), 0) as avg_donation,
                    COALESCE(MAX(amount), 0) as largest_donation,
                    COUNT(DISTINCT COALESCE(donor_email, user_id)) as unique_donors,
                    COALESCE(SUM(CASE WHEN donation_type = 'one_time' THEN amount ELSE 0 END), 0) as one_time_amount,
                    COALESCE(SUM(CASE WHEN donation_type = 'one_time' THEN 1 ELSE 0 END), 0) as one_time_count,
                    COALESCE(SUM(CASE WHEN donation_type = 'monthly' THEN amount ELSE 0 END), 0) as monthly_amount,
                    COALESCE(SUM(CASE WHEN donation_type = 'monthly' THEN 1 ELSE 0 END), 0) as monthly_count
                ")
                ->first();

            // ---- Previous period (same length) ----
            // Carbon 3 me diffInDays signed hai — hamesha pehle→baad me lena
            $spanDays = max(1, (int) abs($from->diffInDays($to)) + 1);
            $prevTo = $from->copy()->subDay();
            $prevFrom = $prevTo->copy()->subDays($spanDays - 1);

            $prevAmount = $compare
                ? (float) (clone $base())
                    ->whereBetween('created_at', [$prevFrom->startOfDay(), $prevTo->endOfDay()])
                    ->sum('amount')
                : 0.0;

            // ---- Series (grouped SQL, no N+1) ----
            $select = $this->bucketExpression($group);

            $seriesRows = (clone $base())
                ->whereBetween('created_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()])
                ->selectRaw("{$select}, SUM(amount) as amount, COUNT(*) as count,
                    COALESCE(SUM(CASE WHEN donation_type = 'one_time' THEN amount ELSE 0 END), 0) as one_time,
                    COALESCE(SUM(CASE WHEN donation_type = 'monthly' THEN amount ELSE 0 END), 0) as monthly")
                ->groupBy('bucket')
                ->orderBy('bucket')
                ->get()
                ->keyBy('bucket');

            $prevSeries = collect();
            if ($compare) {
                $prevSeries = (clone $base())
                    ->whereBetween('created_at', [$prevFrom->startOfDay(), $prevTo->endOfDay()])
                    ->selectRaw("{$select}, SUM(amount) as amount")
                    ->groupBy('bucket')
                    ->get()
                    ->keyBy('bucket');
            }

            $series = $this->zeroFill($from, $to, $group, $seriesRows, $prevSeries);

            // ---- By cause ----
            $byCause = (clone $base())
                ->whereBetween('donations.created_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()])
                ->leftJoin('causes', 'causes.id', '=', 'donations.cause_id')
                ->selectRaw("
                    donations.cause_id as cause_id,
                    COALESCE(causes.title, 'Unspecified') as title,
                    SUM(donations.amount) as amount,
                    COUNT(*) as count")
                ->groupBy('donations.cause_id', 'causes.title')
                ->orderByDesc('amount')
                ->limit(8)
                ->get()
                ->map(fn ($r) => [
                    'cause_id' => $r->cause_id !== null ? (int) $r->cause_id : null,
                    'title' => $r->title,
                    'amount' => (float) $r->amount,
                    'count' => (int) $r->count,
                ]);

            // ---- Top campaigns ----
            $topCampaigns = (clone $base())
                ->whereBetween('donations.created_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()])
                ->whereNotNull('donations.campaign_id')
                ->leftJoin('campaigns', 'campaigns.id', '=', 'donations.campaign_id')
                ->selectRaw("
                    campaigns.id as id, campaigns.title as title,
                    SUM(donations.amount) as raised, COALESCE(campaigns.goal_amount, 0) as goal")
                ->groupBy('campaigns.id', 'campaigns.title', 'campaigns.goal_amount')
                ->orderByDesc('raised')
                ->limit(5)
                ->get()
                ->map(fn ($r) => [
                    'id' => (int) $r->id,
                    'title' => $r->title,
                    'raised' => (float) $r->raised,
                    'goal' => (float) $r->goal,
                ]);

            $totalAmount = (float) ($summaryRow->total_amount ?? 0);

            return [
                'range' => [
                    'from' => $from->format('Y-m-d'),
                    'to' => $to->format('Y-m-d'),
                    'group' => $group,
                ],
                'summary' => [
                    'total_amount' => $totalAmount,
                    'total_count' => (int) ($summaryRow->total_count ?? 0),
                    'avg_donation' => (float) ($summaryRow->avg_donation ?? 0),
                    'largest_donation' => (float) ($summaryRow->largest_donation ?? 0),
                    'unique_donors' => (int) ($summaryRow->unique_donors ?? 0),
                    'previous_total_amount' => $prevAmount,
                    'change_pct' => $prevAmount > 0 ? round((($totalAmount - $prevAmount) / $prevAmount) * 100, 1) : ($totalAmount > 0 ? 100.0 : 0.0),
                ],
                'series' => $series,
                'by_cause' => $byCause,
                'by_type' => [
                    'one_time' => [
                        'amount' => (float) ($summaryRow->one_time_amount ?? 0),
                        'count' => (int) ($summaryRow->one_time_count ?? 0),
                    ],
                    'monthly' => [
                        'amount' => (float) ($summaryRow->monthly_amount ?? 0),
                        'count' => (int) ($summaryRow->monthly_count ?? 0),
                    ],
                ],
                'top_campaigns' => $topCampaigns,
            ];
        });

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $data]);
    }

    /**
     * Grouping expression — MySQL production, SQLite (phpunit) dono par chale.
     * Output format: Y-m-d (day), Y-Www (week), Y-m (month) — same jo zeroFill use karta hai.
     */
    private function bucketExpression(string $group): string
    {
        $isSqlite = DB::connection()->getDriverName() === 'sqlite';

        if ($group === 'day') {
            return $isSqlite
                ? "strftime('%Y-%m-%d', donations.created_at) as bucket"
                : "DATE(donations.created_at) as bucket";
        }

        if ($group === 'week') {
            return $isSqlite
                ? "strftime('%Y-W%W', donations.created_at) as bucket"
                : "DATE_FORMAT(donations.created_at, '%x-W%v') as bucket";
        }

        return $isSqlite
            ? "strftime('%Y-%m', donations.created_at) as bucket"
            : "DATE_FORMAT(donations.created_at, '%Y-%m') as bucket";
    }

    /** range → [Carbon from, Carbon to] (custom me max 5 saal). */
    private function resolveRange(string $range, ?string $fromStr, ?string $toStr): array
    {
        $to = now()->startOfDay();

        [$from, $end] = match ($range) {
            '7d' => [$to->copy()->subDays(6), $to],
            '30d' => [$to->copy()->subDays(29), $to],
            '90d' => [$to->copy()->subDays(89), $to],
            '12m' => [$to->copy()->subMonths(11)->startOfMonth(), $to],
            'ytd' => [$to->copy()->startOfYear(), $to],
            'all' => [Donation::min('created_at') ? Carbon::parse(Donation::min('created_at'))->startOfDay() : $to->copy()->subYear(), $to],
            default => [
                Carbon::createFromFormat('Y-m-d', $fromStr)->startOfDay(),
                Carbon::createFromFormat('Y-m-d', $toStr)->startOfDay(),
            ],
        };

        if ((int) abs($from->diffInYears($end)) >= 5 && $range === 'custom') {
            abort(response()->json([
                'success' => false,
                'message' => 'Custom range cannot exceed 5 years.',
            ], 422));
        }

        if ($from->greaterThan($end)) {
            abort(response()->json([
                'success' => false,
                'message' => 'from must be before to.',
            ], 422));
        }

        return [$from, $end];
    }

    private function autoGroup(Carbon $from, Carbon $to): string
    {
        $days = (int) abs($from->diffInDays($to)) + 1;
        if ($days <= 31) return 'day';
        if ($days <= 180) return 'week';
        return 'month';
    }

    /** Empty buckets zero rakho taaki chart line continuous rahe. */
    private function zeroFill(Carbon $from, Carbon $to, string $group, $seriesRows, $prevSeries): array
    {
        $out = [];
        $cursor = $from->copy();

        while ($cursor->lessThanOrEqualTo($to)) {
            [$bucket, $label] = match ($group) {
                'day' => [$cursor->format('Y-m-d'), $cursor->format('d M Y')],
                'week' => [sprintf('%s-W%02d', $cursor->format('Y'), $cursor->format('W')), $cursor->format('d M Y')],
                default => [$cursor->format('Y-m'), $cursor->format('M Y')],
            };

            $row = $seriesRows->get($bucket);
            $prev = $prevSeries->get($bucket);

            $out[] = [
                'period' => $bucket,
                'label' => $label,
                'amount' => $row ? (float) $row->amount : 0.0,
                'count' => $row ? (int) $row->count : 0,
                'one_time' => $row ? (float) $row->one_time : 0.0,
                'monthly' => $row ? (float) $row->monthly : 0.0,
                'previous_amount' => $prev ? (float) $prev->amount : 0.0,
            ];

            match ($group) {
                'day' => $cursor->addDay(),
                'week' => $cursor->addWeek(),
                default => $cursor->addMonthNoOverflow(),
            };
        }

        return $out;
    }
}
