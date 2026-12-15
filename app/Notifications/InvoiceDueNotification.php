<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class InvoiceDueNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $invoiceId,
        public string $invoiceNumber,
        public int $amount,
        public string $dueDate
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Pengingat Tagihan Jatuh Tempo',
            'message' => "Tagihan {$this->invoiceNumber} sebesar Rp ".number_format($this->amount, 0, ',', '.')." akan jatuh tempo pada {$this->dueDate}.",
            'invoice_id' => $this->invoiceId,
            'due_date' => $this->dueDate,
            'url' => '/invoices',
        ];
    }
}