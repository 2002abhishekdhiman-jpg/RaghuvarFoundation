<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Cause;
use App\Models\Donation;
use App\Models\PaymentTransaction;
use App\Models\User;
use App\Notifications\NewDonationReceived;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Public Razorpay checkout flow (no Sanctum — donor is anonymous):
 *
 *  1. POST /api/v1/checkout/order     → create pending Donation + Razorpay order
 *  2. donor completes Razorpay checkout in browser
 *  3. POST /api/v1/checkout/verify    → verify signature, mark success, notify admins
 *  4. POST /api/v1/razorpay/webhook   → server-side confirmation (idempotent)
 *
 * Razorpay PHP SDK ki zaroorat nahi — basic-auth REST calls + HMAC signature
 * verification dono yahin hai (SDK ke bina kam chalta hai, kam dependency).
 */
class DonationCheckoutController extends Controller
{
    private function cfg(string $key): ?string
    {
        return config("razorpay.{$key}") ?: null;
    }

    /** Razorpay order banao (amount paise me, INR). */
    public function order(Request $request): JsonResponse
    {
        $keyId = $this->cfg('key_id');
        $keySecret = $this->cfg('key_secret');

        if (! $keyId || ! $keySecret) {
            return response()->json([
                'success' => false,
                'message' => 'Payments are not configured yet. Please contact us to donate.',
            ], 503);
        }

        $validated = $request->validate([
            'amount' => ['required', 'integer', 'min:1', 'max:10000000'],
            'donor_name' => ['required', 'string', 'max:150'],
            'donor_email' => ['required', 'email', 'max:255'],
            'donor_phone' => ['nullable', 'string', 'max:20'],
            'donation_type' => ['nullable', 'in:one_time,monthly'],
            'cause_slug' => ['nullable', 'string', 'max:120'],
            'campaign_id' => ['nullable', 'integer', 'exists:campaigns,id'],
            'anonymous' => ['nullable', 'boolean'],
        ]);

        $cause = null;
        if (! empty($validated['cause_slug'])) {
            $cause = Cause::where('slug', $validated['cause_slug'])->first();
        }

        $type = $validated['donation_type'] ?? 'one_time';
        $amount = (float) $validated['amount'];

        try {
            [$donation, $order] = DB::transaction(function () use ($validated, $cause, $type, $amount, $keyId, $keySecret) {
            $donation = Donation::create([
                'donation_number' => 'DON-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6)),
                'donor_name' => $validated['donor_name'],
                'donor_email' => $validated['donor_email'],
                'donor_phone' => $validated['donor_phone'] ?? null,
                'amount' => $amount,
                'currency' => 'INR',
                'donation_type' => $type,
                'cause_id' => $cause?->id,
                'campaign_id' => $validated['campaign_id'] ?? null,
                'payment_status' => Donation::STATUS_PENDING,
                'anonymous' => (bool) ($validated['anonymous'] ?? false),
            ]);

            $response = Http::withBasicAuth($keyId, $keySecret)
                ->timeout(20)
                ->post(config('razorpay.api_base') . '/orders', [
                    'amount' => (int) round($amount * 100), // paise
                    'currency' => 'INR',
                    'receipt' => $donation->donation_number,
                    'notes' => ['donation_id' => (string) $donation->id],
                ]);

            if (! $response->ok()) {
                Log::error('Razorpay order failed', ['status' => $response->status(), 'body' => $response->body()]);
                throw new \RuntimeException('Could not start the payment session. Please try again.');
            }

            $order = $response->json();

            PaymentTransaction::create([
                'donation_id' => $donation->id,
                'gateway' => 'razorpay',
                'gateway_order_id' => $order['id'],
                'amount' => $amount,
                'currency' => 'INR',
                'status' => 'created',
                'gateway_response' => $order,
            ]);

            return [$donation, $order];
            });
        } catch (\RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 502);
        } catch (\Throwable $e) {
            Log::error('Checkout order failed', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Could not start the payment session. Please try again.',
            ], 502);
        }

        return response()->json([
            'success' => true,
            'message' => 'Order created',
            'data' => [
                'key_id' => $keyId,
                'order_id' => $order['id'],
                'amount' => $order['amount'],
                'currency' => $order['currency'],
                'donation_number' => $donation->donation_number,
            ],
        ]);
    }

    /** Browser callback: signature verify → donation success + notify super admins. */
    public function verify(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'razorpay_order_id' => ['required', 'string'],
            'razorpay_payment_id' => ['required', 'string'],
            'razorpay_signature' => ['required', 'string'],
        ]);

        $secret = $this->cfg('key_secret');
        if (! $secret) {
            return response()->json(['success' => false, 'message' => 'Payments not configured.'], 503);
        }

        $expected = hash_hmac('sha256', $validated['razorpay_order_id'] . '|' . $validated['razorpay_payment_id'], $secret);

        if (! hash_equals($expected, $validated['razorpay_signature'])) {
            return response()->json(['success' => false, 'message' => 'Invalid payment signature.'], 422);
        }

        $tx = PaymentTransaction::where('gateway', 'razorpay')
            ->where('gateway_order_id', $validated['razorpay_order_id'])
            ->first();

        if (! $tx) {
            return response()->json(['success' => false, 'message' => 'Order not found.'], 404);
        }

        $this->markSuccess($tx, $validated['razorpay_payment_id'], $validated['razorpay_signature']);

        return response()->json([
            'success' => true,
            'message' => 'Payment verified',
            'data' => ['donation_number' => $tx->donation->donation_number],
        ]);
    }

    /**
     * Razorpay webhook — gateway se authoritative confirmation.
     * Header X-Razorpay-Signature = HMAC-SHA256(body, webhook_secret).
     * Idempotent: pehle se success ho to kuch nahi karta.
     */
    public function webhook(Request $request): JsonResponse
    {
        $secret = $this->cfg('webhook_secret');
        if (! $secret) {
            return response()->json(['success' => false, 'message' => 'Webhook not configured.'], 503);
        }

        $signature = $request->header('X-Razorpay-Signature');
        $expected = hash_hmac('sha256', $request->getContent(), $secret);

        if (! $signature || ! hash_equals($expected, $signature)) {
            return response()->json(['success' => false, 'message' => 'Invalid signature.'], 401);
        }

        $event = $request->input('event');
        $entity = $request->input('payload.payment.entity');

        if (str_starts_with((string) $event, 'payment.') && $entity) {
            $orderId = $entity['order_id'] ?? null;
            $paymentId = $entity['id'] ?? null;

            $tx = $orderId
                ? PaymentTransaction::where('gateway', 'razorpay')->where('gateway_order_id', $orderId)->first()
                : null;

            if ($tx) {
                if ($event === 'payment.captured') {
                    $this->markSuccess($tx, $paymentId, null, $entity);
                } elseif ($event === 'payment.failed' && $tx->status !== 'success') {
                    $tx->update(['status' => 'failed', 'gateway_response' => $entity]);
                    $tx->donation?->update(['payment_status' => Donation::STATUS_FAILED]);
                }
            }
        }

        return response()->json(['success' => true]);
    }

    /** Shared success transition (verify + webhook dono use karte hain, idempotent). */
    private function markSuccess(PaymentTransaction $tx, ?string $paymentId, ?string $signature, ?array $entity = null): void
    {
        if ($tx->status === 'success') return;

        $donation = $tx->donation;

        DB::transaction(function () use ($tx, $donation, $paymentId, $signature, $entity) {
            $tx->update([
                'gateway_payment_id' => $paymentId,
                'gateway_signature' => $signature,
                'status' => 'success',
                'paid_at' => now(),
                'gateway_response' => $entity ?? $tx->gateway_response,
            ]);

            $donation->update([
                'payment_status' => Donation::STATUS_SUCCESS,
                'receipt_number' => $donation->receipt_number ?? ('80G-' . now()->format('Y') . '-' . str_pad((string) $donation->id, 5, '0', STR_PAD_LEFT)),
                'receipt_generated_at' => now(),
            ]);
        });

        // Super admins ko database notification (dashboard bell)
        try {
            $causeTitle = $donation->cause?->title;
            $admins = User::whereHas('role', fn ($q) => $q->where('slug', 'super-admin'))->get();
            foreach ($admins as $admin) {
                $admin->notify(new NewDonationReceived(
                    $donation->id,
                    $donation->donation_number,
                    (float) $donation->amount,
                    $donation->donor_name,
                    $donation->donor_email,
                    $donation->donation_type,
                    $causeTitle,
                ));
            }
        } catch (\Throwable $e) {
            Log::warning('Donation notification failed', ['error' => $e->getMessage()]);
        }
    }
}
