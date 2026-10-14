<?php

namespace App\Http\Controllers\Api\Admin;

use App\Models\ContactMessage;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Contact messages from the public form.
 */
class ContactMessagesController extends BaseCrudController
{
    protected string $model = ContactMessage::class;
    protected string $module = 'contact_messages';
    protected string $nameField = 'subject';
    protected array $searchable = ['name', 'email', 'subject', 'message'];
    protected array $sortable = ['id', 'created_at'];

    protected function validatePayload(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'status' => ['sometimes', Rule::in(['new', 'read', 'assigned', 'archived'])],
            'assigned_to' => ['sometimes', 'nullable', Rule::exists('users', 'id')],
        ]);
    }
}
