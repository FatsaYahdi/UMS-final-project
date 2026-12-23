<?php

namespace App\Notifications;

use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentVerifiedNotification extends Notification
{
    use Queueable;

    public function __construct(
        public Payment $payment
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $content = $this->buildContent();

        return (new MailMessage)
            ->subject($content['title'])
            ->greeting('Halo, ' . ($notifiable->name ?? 'Penghuni') . '!')
            ->line($content['message'])
            ->action('Lihat Pembayaran', url($content['url']))
            ->line('Terima kasih telah menggunakan KostPilot.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            ...$this->buildContent(),
            'payment_id' => $this->payment->id,
            'invoice_id' => $this->payment->invoice_id,
            'status' => $this->payment->status,
        ];
    }

    /**
     * @return array{title: string, message: string, url: string}
     */
    private function buildContent(): array
    {
        $invoice = $this->payment->invoice;
        $period = $invoice?->period ?? '#' . $this->payment->invoice_id;
        $attributes = $this->payment->getAttributes();
        $amount = $attributes['amount'] ?? $invoice?->amount ?? 0;
        $formattedAmount = 'Rp ' . number_format((int) $amount, 0, ',', '.');

        if ($this->payment->status === 'rejected') {
            $reason = trim((string) ($this->payment->rejection_reason ?? ''));
            $message = "Pembayaran tagihan periode {$period} ({$formattedAmount}) ditolak.";

            if ($reason !== '') {
                $message .= " Alasan: {$reason}";
            }

            return [
                'title' => 'Pembayaran Ditolak',
                'message' => $message,
                'url' => '/payments',
            ];
        }

        return [
            'title' => 'Pembayaran Disetujui',
            'message' => "Pembayaran tagihan periode {$period} sebesar {$formattedAmount} telah diverifikasi dan disetujui.",
            'url' => '/payments',
        ];
    }
}