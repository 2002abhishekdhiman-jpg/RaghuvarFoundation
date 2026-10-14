<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * Donations ka data-scope filter — dashboard aur donation-overview
 * yahin se use karte hain, taaki branch-admin ko global numbers kabhi
 * na dikhen (pehle this-month/trend me scope leak tha).
 */
class DonationScope
{
    public static function apply(Builder $query, User $user): Builder
    {
        // donations table me branch_id nahi hai; branch scope campaign ke
        // branch se lagta hai (bina campaign ke donation global rehte hain).
        if ($user->data_scope === User::SCOPE_OWN_BRANCH && ! $user->isSuperAdmin()) {
            $query->where(function (Builder $q) use ($user) {
                $q->whereHas('campaign', fn (Builder $c) => $c->where('branch_id', $user->branch_id))
                    ->orWhereNull('campaign_id');
            });
        }

        return $query;
    }
}
