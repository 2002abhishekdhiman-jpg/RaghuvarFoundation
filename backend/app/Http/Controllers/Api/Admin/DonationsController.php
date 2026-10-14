<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\Donation;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Donations — financial records. Read + limited edits only:
 * no create (Razorpay flow), no delete (financial rule), only
 * annotation-style updates are allowed.
 */
class DonationsController extends BaseCrudController
{
    protected string $model = Donation::class;
    protected string $module = 'donations';
    protected string $nameField = 'donation_number';
    protected array $with = ['cause:id,title,slug', 'campaign:id,title,slug'];
    protected array $searchable = ['donation_number', 'donor_name', 'donor_email', 'receipt_number'];
    protected array $sortable = ['id', 'amount', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when(in_array($request->input('payment_status'), ['pending', 'success', 'failed', 'refunded'], true),
                fn (Builder $q) => $q->where('payment_status', $request->input('payment_status')))
            ->when(in_array($request->input('donation_type'), ['one_time', 'monthly'], true),
                fn (Builder $q) => $q->where('donation_type', $request->input('donation_type')))
            ->when($request->filled('cause_id'), fn (Builder $q) => $q->where('cause_id', (int) $request->input('cause_id')))
            ->when($request->filled('campaign_id'), fn (Builder $q) => $q->where('campaign_id', (int) $request->input('campaign_id')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'receipt_number' => ['sometimes', 'nullable', 'string', 'max:40'],
        ]);
    }

    protected function assertDeletable(Request $request, Model $model): void
    {
        $this->fail(['id' => ['Donations are permanent financial records and cannot be deleted.']]);
    }
}
