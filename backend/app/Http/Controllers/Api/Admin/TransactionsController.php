<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\PaymentTransaction;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Payment transactions — strictly read-only (gateway-side truth).
 */
class TransactionsController extends BaseCrudController
{
    protected string $model = PaymentTransaction::class;
    protected string $module = 'transactions';
    protected string $nameField = 'gateway_order_id';
    protected array $with = ['donation:id,donation_number,donor_name,amount'];
    protected array $searchable = ['gateway_order_id', 'gateway_payment_id', 'gateway'];
    protected array $sortable = ['id', 'amount', 'paid_at', 'created_at'];

    protected function query(Request $request): Builder
    {
        return parent::query($request)
            ->when(in_array($request->input('status'), ['created', 'success', 'failed'], true),
                fn (Builder $q) => $q->where('status', $request->input('status')))
            ->when($request->filled('gateway'), fn (Builder $q) => $q->where('gateway', $request->input('gateway')));
    }

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        $this->fail(['id' => ['Payment transactions are read-only.']]);

        return [];
    }
}
