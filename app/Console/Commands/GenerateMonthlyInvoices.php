<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use App\Models\Tenancy;
use Illuminate\Console\Command;

class GenerateMonthlyInvoices extends Command
{
    protected $signature = 'invoices:generate';

    protected $description = 'Generate tagihan bulanan otomatis untuk semua tenancy yang aktif';

    public function handle(): int
    {
        $period = now()->format('Y-m');
        $dueDate = now()->addDays(10)->toDateString();

        $tenancies = Tenancy::with('room')->whereRaw('is_active IS TRUE')->get();
        $createdCount = 0;

        foreach ($tenancies as $tenancy) {
            // Cek agar tidak terjadi duplikasi tagihan di periode yang sama
            $exists = Invoice::where('tenancy_id', $tenancy->id)
                ->where('period', $period)
                ->exists();

            if (! $exists && $tenancy->room) {
                Invoice::create([
                    'tenancy_id' => $tenancy->id,
                    'period' => $period,
                    'amount' => (int) ($tenancy->room->price ?? 0),
                    'due_date' => $dueDate,
                    'status' => 'unpaid',
                ]);

                $createdCount++;
            }
        }

        $this->info("Berhasil membuat {$createdCount} tagihan baru untuk periode {$period}.");

        return self::SUCCESS;
    }
}