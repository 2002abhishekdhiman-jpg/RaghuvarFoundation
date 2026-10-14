<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/** Contact form submit hone par super-admin ko database notification (sync, bina queue worker). */
class NewContactMessageReceived extends Notification
{
    use Queueable;

    public function __construct(
        public int $messageId,
        public string $name,
        public string $email,
        public ?string $phone,
        public ?string $subject,
        public string $preview,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'kind' => 'contact',
            'title' => 'New contact form submission',
            'body' => sprintf('%s (%s): %s', $this->name, $this->subject ?: 'General', $this->preview),
            'message_id' => $this->messageId,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'subject' => $this->subject,
            'href' => '/admin/contact-messages',
        ];
    }
}
