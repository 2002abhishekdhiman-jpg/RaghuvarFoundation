<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAdminRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // permission handled by middleware
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:20'],
            'password' => ['required', 'string', 'min:10'],
            'role_slug' => ['required', 'exists:roles,slug'],
            'branch_id' => ['nullable', 'exists:branches,id'],
            'status' => ['nullable', 'in:active,disabled'],
            'data_scope' => ['nullable', 'in:GLOBAL,OWN_BRANCH,ASSIGNED_RECORDS,OWN_RECORDS'],
        ];
    }
}
