<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use App\Models\Tenancy;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class GenerateMonthlyInvoices extends Command
{
    protected $signature = 'invoices:generate';
    protected $description = 'Generate tagihan bulanan otomatis untuk semua tenancy yang aktif';

    public function handle()
    {
        $billingMonth = now()->format('Y-m');
        $dueDate = now()->addDays(10)->toDateString();

        $tenancies = Tenancy::with('room')->where('status', 'active')->get();
        $createdCount = 0;

        foreach ($tenancies as $tenancy) {
            // Cegah duplikasi tagihan di bulan yang sama
            $exists = Invoice::where('tenancy_id', $tenancy->id)
                ->where('billing_month', $billingMonth)
                ->exists();

            if (!$exists && $tenancy->room) {
                $baseAmount = $tenancy->room->price ?? 0;

                Invoice::create([
                    'tenancy_id' => $tenancy->id,
                    'invoice_number' => 'INV-' . strtoupper(Str::random(8)),
                    'billing_month' => $billingMonth,
                    'due_date' => $dueDate,
                    'base_amount' => $baseAmount,
                    'additional_amount' => 0,
                    'total_amount' => $baseAmount,
                    'status' => 'unpaid',
                ]);

                $createdCount++;
            }
        }

        $this->info("Berhasil membuat {$createdCount} tagihan baru untuk periode {$billingMonth}.");
    }
}