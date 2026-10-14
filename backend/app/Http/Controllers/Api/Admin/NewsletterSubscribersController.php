<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\NewsletterSubscriber;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Newsletter subscribers.
 */
class NewsletterSubscribersController extends BaseCrudController
{
    protected string $model = NewsletterSubscriber::class;
    protected string $module = 'newsletter';
    protected string $nameField = 'email';
    protected array $searchable = ['email'];
    protected array $sortable = ['id', 'email', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'email' => ['sometimes', 'email', 'max:255', $this->unique('newsletter_subscribers', 'email', $model)],
            'status' => ['sometimes', Rule::in(['subscribed', 'unsubscribed'])],
        ]);
    }
}
