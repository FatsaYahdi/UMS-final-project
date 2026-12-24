<?php

namespace App\Http\Controllers;

use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class IncomeReportController extends Controller
{
    private function getMonthlyReportData(int $month, int $year): array
    {
        $month = max(1, min(12, $month));
        $start = Carbon::createFromDate($year, $month, 1)->startOfMonth();
        $nextMonth = $start->copy()->addMonth();

        $payments = collect();
        $totalIncome = 0;
        $verifiedCount = 0;
        $pendingCount = 0;

        if (Schema::hasTable('payments')) {
            $hasPaymentAmount = Schema::hasColumn('payments', 'amount');
            $hasInvoicesJoin = ! $hasPaymentAmount
                && Schema::hasTable('invoices')
                && Schema::hasColumn('payments', 'invoice_id')
                && Schema::hasColumn('invoices', 'amount');
            $hasPaidAt = Schema::hasColumn('payments', 'paid_at');

            $baseQuery = DB::table('payments');

            if ($hasInvoicesJoin) {
                $baseQuery->leftJoin('invoices', 'payments.invoice_id', '=', 'invoices.id');
            }

            $baseQuery->where(function ($sub) use ($start, $nextMonth, $hasPaidAt) {
                if ($hasPaidAt) {
                    $sub->where(function ($paid) use ($start, $nextMonth) {
                        $paid->where('payments.paid_at', '>=', $start->toDateString())
                            ->where('payments.paid_at', '<', $nextMonth->toDateString());
                    })->orWhere(function ($fallback) use ($start, $nextMonth) {
                        $fallback->whereNull('payments.paid_at')
                            ->where('payments.created_at', '>=', $start->toDateString())
                            ->where('payments.created_at', '<', $nextMonth->toDateString());
                    });
                } else {
                    $sub->where('payments.created_at', '>=', $start->toDateString())
                        ->where('payments.created_at', '<', $nextMonth->toDateString());
                }
            });

            $select = ['payments.*'];
            if ($hasInvoicesJoin) {
                $select[] = DB::raw('COALESCE(invoices.amount, 0) as amount');
            }

            if (Schema::hasColumn('payments', 'status')) {
                $verifiedCount = (clone $baseQuery)->where('payments.status', 'approved')->count();
                $pendingCount = (clone $baseQuery)->where('payments.status', 'pending')->count();
                $payments = (clone $baseQuery)
                    ->where('payments.status', 'approved')
                    ->select($select)
                    ->orderByDesc('payments.created_at')
                    ->get();
            } else {
                $payments = (clone $baseQuery)
                    ->select($select)
                    ->orderByDesc('payments.created_at')
                    ->get();
                $verifiedCount = $payments->count();
            }

            $payments = $payments->map(function ($payment) {
                $payment->amount = (int) ($payment->amount ?? 0);

                return $payment;
            });

            $totalIncome = (int) $payments->sum('amount');
        }

        $periodLabel = $start->copy()
            ->locale('id')
            ->translatedFormat('F Y');

        return [
            'filters' => [
                'month' => $month,
                'year' => $year,
                'periodLabel' => $periodLabel,
            ],
            'summary' => [
                'totalIncome' => $totalIncome,
                'verifiedCount' => $verifiedCount,
                'pendingCount' => $pendingCount,
            ],
            'payments' => $payments,
        ];
    }

    public function index(Request $request)
    {
        $month = (int) $request->input('month', now()->month);
        $year = (int) $request->input('year', now()->year);

        return Inertia::render('incomes/index', $this->getMonthlyReportData($month, $year));
    }

    public function exportPdf(Request $request)
    {
        $month = (int) $request->input('month', now()->month);
        $year = (int) $request->input('year', now()->year);

        $data = $this->getMonthlyReportData($month, $year);
        $data['generatedAt'] = now()->format('d/m/Y H:i');

        $pdf = Pdf::loadView('pdf.income-report', $data)
            ->setPaper('a4', 'portrait');

        $filename = sprintf(
            'Laporan-Pendapatan-Kost-%04d-%02d.pdf',
            $data['filters']['year'],
            $data['filters']['month'],
        );

        return $pdf->download($filename);
    }
}