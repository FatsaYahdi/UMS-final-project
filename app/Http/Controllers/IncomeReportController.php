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
        $payments = collect();
        $totalIncome = 0;
        $verifiedCount = 0;
        $pendingCount = 0;

        if (Schema::hasTable('payments')) {
            $baseQuery = DB::table('payments')
                ->whereMonth('created_at', $month)
                ->whereYear('created_at', $year);

            if (Schema::hasColumn('payments', 'status')) {
                $verifiedCount = (clone $baseQuery)->where('status', 'verified')->count();
                $pendingCount = (clone $baseQuery)->where('status', 'pending')->count();
                $payments = (clone $baseQuery)
                    ->where('status', 'verified')
                    ->orderByDesc('created_at')
                    ->get();
            } else {
                $payments = (clone $baseQuery)->orderByDesc('created_at')->get();
                $verifiedCount = $payments->count();
            }

            if (Schema::hasColumn('payments', 'amount')) {
                $totalIncome = (int) $payments->sum('amount');
            }
        }

        $periodLabel = Carbon::createFromDate($year, $month, 1)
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

        $filename = sprintf('Laporan-Pendapatan-Kost-%04d-%02d.pdf', $year, $month);

        return $pdf->download($filename);
    }
}