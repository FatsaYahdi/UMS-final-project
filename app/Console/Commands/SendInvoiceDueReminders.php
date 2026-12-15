<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Notifications\InvoiceDueNotification;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class SendInvoiceDueReminders extends Command
{
    protected $signature = 'invoices:send-reminders';

    protected $description = 'Kirim notifikasi pengingat tagihan jatuh tempo ke queue';

    public function handle(): int
    {
        if (! Schema::hasTable('invoices')) {
            $this->warn('Tabel invoices belum tersedia.');

            return self::SUCCESS;
        }

        // Cari tagihan unpaid yang jatuh tempo dalam 3 hari ke depan atau hari ini
        $targetDate = now()->addDays(3)->toDateString();

        $invoices = DB::table('invoices')
            ->whereIn('status', ['unpaid', 'pending', 'overdue'])
            ->whereDate('due_date', '<=', $targetDate)
            ->get();

        $count = 0;

        foreach ($invoices as $invoice) {
            // Cari user tenant terkait (melalui tenancy_id atau user_id jika tersedia)
            $user = null;

            if (isset($invoice->user_id)) {
                $user = User::find($invoice->user_id);
            } elseif (isset($invoice->tenancy_id) && Schema::hasTable('tenancies')) {
                $tenancy = DB::table('tenancies')->where('id', $invoice->tenancy_id)->first();
                if ($tenancy && isset($tenancy->user_id)) {
                    $user = User::find($tenancy->user_id);
                }
            }

            if ($user) {
                $invoiceNumber = $invoice->invoice_number ?? "INV-#{$invoice->id}";
                $amount = (int) ($invoice->total_amount ?? $invoice->amount ?? 0);
                $dueDate = (string) ($invoice->due_date ?? now()->toDateString());

                $user->notify(new InvoiceDueNotification(
                    $invoice->id,
                    $invoiceNumber,
                    $amount,
                    $dueDate
                ));
                $count++;
            }
        }

        $this->info("Berhasil memasukkan {$count} notifikasi pengingat ke dalam queue.");

        return self::SUCCESS;
    }
}