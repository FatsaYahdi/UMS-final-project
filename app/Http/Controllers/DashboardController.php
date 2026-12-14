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
                $stats['vacantRooms'] = DB::table('rooms')->where('status', 'vacant')->count();
                $vacantRoomsList = DB::table('rooms')
                    ->where('status', 'vacant')
                    ->limit(5)
                    ->get();
            }
        }

        if (Schema::hasTable('tenancies')) {
            $query = DB::table('tenancies');
            if (Schema::hasColumn('tenancies', 'status')) {
                $query->where('status', 'active');
            }
            $stats['activeTenants'] = $query->count();
        }

        if (Schema::hasTable('invoices')) {
            if (Schema::hasColumn('invoices', 'status')) {
                $stats['unpaidInvoices'] = DB::table('invoices')
                    ->whereIn('status', ['unpaid', 'pending', 'overdue'])
                    ->count();
            }
            $recentInvoices = DB::table('invoices')
                ->orderByDesc('created_at')
                ->limit(5)
                ->get();
        }

        if (Schema::hasTable('payments') && Schema::hasColumn('payments', 'amount')) {
            $paymentQuery = DB::table('payments')
                ->whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year);

            if (Schema::hasColumn('payments', 'status')) {
                $paymentQuery->where('status', 'verified');
            }
            $stats['monthlyIncome'] = (int) $paymentQuery->sum('amount');
        }

        $user = Auth::user();

        if ($user && $user->role === 'tenant') {
            return Inertia::render('dashboard/tenant', [
                'stats' => $stats,
                'recentInvoices' => $recentInvoices,
            ]);
        }

        return Inertia::render('dashboard/owner', [
            'stats' => $stats,
            'recentInvoices' => $recentInvoices,
            'vacantRoomsList' => $vacantRoomsList,
        ]);
    }
}
