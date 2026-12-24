<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if ($user && $user->role === 'tenant') {
            $tenantStats = [
                'unpaidInvoices' => 0,
            ];
            $recentInvoices = [];

            if (
                Schema::hasTable('invoices')
                && Schema::hasTable('tenancies')
                && Schema::hasColumn('invoices', 'tenancy_id')
                && Schema::hasColumn('tenancies', 'user_id')
            ) {
                $tenantInvoicesQuery = DB::table('invoices')
                    ->join('tenancies', 'invoices.tenancy_id', '=', 'tenancies.id')
                    ->where('tenancies.user_id', $user->id);

                if (Schema::hasColumn('invoices', 'status')) {
                    $tenantStats['unpaidInvoices'] = (clone $tenantInvoicesQuery)
                        ->whereIn('invoices.status', ['unpaid', 'pending_verification', 'overdue'])
                        ->count();
                }

                $recentInvoices = (clone $tenantInvoicesQuery)
                    ->select('invoices.*')
                    ->orderByDesc('invoices.created_at')
                    ->limit(5)
                    ->get()
                    ->map(function ($invoice) {
                        $invoice->total_amount = (int) ($invoice->amount ?? 0);
                        $invoice->invoice_number = isset($invoice->period)
                            ? "INV-#{$invoice->id} ({$invoice->period})"
                            : "INV-#{$invoice->id}";

                        return $invoice;
                    });
            }

            return Inertia::render('dashboard/tenant', [
                'stats' => $tenantStats,
                'recentInvoices' => $recentInvoices,
            ]);
        }

        $stats = [
            'totalRooms' => 0,
            'occupiedRooms' => 0,
            'vacantRooms' => 0,
            'activeTenants' => 0,
            'unpaidInvoices' => 0,
            'monthlyIncome' => 0,
        ];

        $recentInvoices = [];
        $vacantRoomsList = [];

        if (Schema::hasTable('rooms')) {
            $stats['totalRooms'] = DB::table('rooms')->count();
            if (Schema::hasColumn('rooms', 'status')) {
                $stats['occupiedRooms'] = DB::table('rooms')->where('status', 'occupied')->count();
                $stats['vacantRooms'] = DB::table('rooms')->where('status', 'available')->count();
                $vacantRoomsList = DB::table('rooms')
                    ->where('status', 'available')
                    ->limit(5)
                    ->get();
            }
        }

        if (Schema::hasTable('tenancies')) {
            $query = DB::table('tenancies');
            if (Schema::hasColumn('tenancies', 'is_active')) {
                $query->where('is_active', true);
            } elseif (Schema::hasColumn('tenancies', 'status')) {
                $query->where('status', 'active');
            }
            $stats['activeTenants'] = $query->count();
        }

        if (Schema::hasTable('invoices')) {
            if (Schema::hasColumn('invoices', 'status')) {
                $stats['unpaidInvoices'] = DB::table('invoices')
                    ->whereIn('status', ['unpaid', 'pending_verification', 'overdue'])
                    ->count();
            }
            $recentInvoices = DB::table('invoices')
                ->orderByDesc('created_at')
                ->limit(5)
                ->get();
        }

        if (Schema::hasTable('payments')) {
            $start = now()->startOfMonth();
            $nextMonth = $start->copy()->addMonth();

            $paymentQuery = DB::table('payments');

            if (Schema::hasColumn('payments', 'status')) {
                $paymentQuery->where('payments.status', 'approved');
            }

            if (Schema::hasColumn('payments', 'paid_at')) {
                $paymentQuery->where(function ($sub) use ($start, $nextMonth) {
                    $sub->where(function ($paid) use ($start, $nextMonth) {
                        $paid->where('payments.paid_at', '>=', $start->toDateString())
                            ->where('payments.paid_at', '<', $nextMonth->toDateString());
                    })->orWhere(function ($fallback) use ($start, $nextMonth) {
                        $fallback->whereNull('payments.paid_at')
                            ->where('payments.created_at', '>=', $start->toDateString())
                            ->where('payments.created_at', '<', $nextMonth->toDateString());
                    });
                });
            } else {
                $paymentQuery->where('payments.created_at', '>=', $start->toDateString())
                    ->where('payments.created_at', '<', $nextMonth->toDateString());
            }

            if (Schema::hasColumn('payments', 'amount')) {
                $stats['monthlyIncome'] = (int) $paymentQuery->sum('payments.amount');
            } elseif (
                Schema::hasTable('invoices') &&
                Schema::hasColumn('payments', 'invoice_id') &&
                Schema::hasColumn('invoices', 'amount')
            ) {
                $stats['monthlyIncome'] = (int) $paymentQuery
                    ->join('invoices', 'payments.invoice_id', '=', 'invoices.id')
                    ->sum('invoices.amount');
            }
        }

        return Inertia::render('dashboard/owner', [
            'stats' => $stats,
            'recentInvoices' => $recentInvoices,
            'vacantRoomsList' => $vacantRoomsList,
        ]);
    }
}