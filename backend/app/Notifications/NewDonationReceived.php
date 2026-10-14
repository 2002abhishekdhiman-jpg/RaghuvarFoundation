<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/**
 * Super-admin ko har successful donation ka database notification —
 * dashboard bell me dikhta hai (notifications table, database channel).
 * Synchronous (queue nahi) taaki bina worker ke bhi deliver ho jaye.
 */
class NewDonationReceived extends Notification
{
    use Queueable;

    public function __construct(
        public int $donationId,
        public string $donationNumber,
        public float $amount,
        public string $donorName,
        public string $donorEmail,
        public string $type, // one_time | monthly
        public ?string $causeTitle,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'kind' => 'donation',
            'title' => 'New donation received',
            'body' => sprintf('%s donated ₹%s (%s)', $this->donorName, number_format($this->amount, 0), $this->type),
            'donation_id' => $this->donationId,
            'donation_number' => $this->donationNumber,
            'amount' => $this->amount,
            'donor_name' => $this->donorName,
            'donor_email' => $this->donorEmail,
            'donation_type' => $this->type,
            'cause' => $this->causeTitle,
            'href' => '/admin/donations',
        ];
    }
}
