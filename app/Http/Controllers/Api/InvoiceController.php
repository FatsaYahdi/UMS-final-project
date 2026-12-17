<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Tenancy;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'owner') {
            $invoices = Invoice::with(['tenancy.user', 'tenancy.room'])
                ->latest()
                ->paginate(10);
        } else {
            // Tenant hanya melihat tagihannya sendiri
            $invoices = Invoice::with(['tenancy.room'])
                ->whereHas('tenancy', function ($query) use ($user) {
                    $query->where('user_id', $user->id);
                })
                ->latest()
                ->paginate(10);
        }

        return view('invoices.index', compact('invoices'));
    }

    public function create()
    {
        $tenancies = Tenancy::with(['user', 'room'])->where('status', 'active')->get();
        return view('invoices.create', compact('tenancies'));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'tenancy_id' => 'required|exists:tenancies,id',
            'billing_month' => 'required|string|max:20',
            'due_date' => 'required|date',
            'base_amount' => 'required|numeric|min:0',
            'additional_amount' => 'nullable|numeric|min:0',
        ]);

        $additional = $validated['additional_amount'] ?? 0;

        Invoice::create([
            'tenancy_id' => $validated['tenancy_id'],
            'invoice_number' => 'INV-' . strtoupper(Str::random(8)),
            'billing_month' => $validated['billing_month'],
            'due_date' => $validated['due_date'],
            'base_amount' => $validated['base_amount'],
            'additional_amount' => $additional,
            'total_amount' => $validated['base_amount'] + $additional,
            'status' => 'unpaid',
        ]);

        return redirect()->route('invoices.index')->with('success', 'Tagihan berhasil dibuat.');
    }

    public function show(Invoice $invoice)
    {
        $invoice->load(['tenancy.user', 'tenancy.room', 'payments']);
        return view('invoices.show', compact('invoice'));
    }

    public function edit(Invoice $invoice)
    {
        $tenancies = Tenancy::with(['user', 'room'])->get();
        return view('invoices.edit', compact('invoice', 'tenancies'));
    }

    public function update(Request $request, Invoice $invoice)
    {
        $validated = $request->validate([
            'billing_month' => 'required|string|max:20',
            'due_date' => 'required|date',
            'base_amount' => 'required|numeric|min:0',
            'additional_amount' => 'nullable|numeric|min:0',
            'status' => 'required|in:unpaid,pending_verification,paid,overdue',
        ]);

        $additional = $validated['additional_amount'] ?? 0;

        $invoice->update([
            'billing_month' => $validated['billing_month'],
            'due_date' => $validated['due_date'],
            'base_amount' => $validated['base_amount'],
            'additional_amount' => $additional,
            'total_amount' => $validated['base_amount'] + $additional,
            'status' => $validated['status'],
        ]);

        return redirect()->route('invoices.index')->with('success', 'Tagihan berhasil diperbarui.');
    }

    public function destroy(Invoice $invoice)
    {
        $invoice->delete();
        return redirect()->route('invoices.index')->with('success', 'Tagihan berhasil dihapus.');
    }
}