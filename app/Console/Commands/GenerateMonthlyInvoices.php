<?php

namespace App\Console\Commands;

use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Tenancy;
use Illuminate\Console\Command;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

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
            $exists = Invoice::where('tenancy_id', $tenancy->id)
                ->where('period', $period)
                ->exists();

            if (! $exists && $tenancy->room) {
                try {
                    DB::transaction(function () use ($tenancy, $period, $dueDate) {
                        $room = $tenancy->room;
                        $roomPrice = (int) ($room->price ?? 0);
                        $roomLabel = $room->room_number ?? $room->number ?? $room->name ?? ('#' . $room->id);

                        $invoice = Invoice::create([
                            'tenancy_id' => $tenancy->id,
                            'period' => $period,
                            'amount' => $roomPrice,
                            'due_date' => $dueDate,
                            'status' => 'unpaid',
                        ]);

                        InvoiceItem::create([
                            'invoice_id' => $invoice->id,
                            'facility_id' => null,
                            'description' => 'Sewa Kamar ' . $roomLabel,
                            'amount' => $roomPrice,
                        ]);
                    });

                    $createdCount++;
                } catch (UniqueConstraintViolationException) {
                    continue;
                }
            }
        }

        $this->info("Berhasil membuat {$createdCount} tagihan baru untuk periode {$period}.");

        return self::SUCCESS;
    }
}
