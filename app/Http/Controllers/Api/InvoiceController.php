<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;
use App\Models\Invoice;
use App\Models\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    public function index(Request $request): Response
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

        return Inertia::render('invoices/index', [
            'invoices' => $invoices,
        ]);
    }

    public function create()
    {
        $tenancies = Tenancy::with(['user', 'room'])->where('status', 'active')->get();
        return Inertia::render('invoices/create', [
            'tenancies' => $tenancies,
        ]);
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

        // return redirect()->route('invoices.index')->with('success', 'Tagihan berhasil dibuat.');
        return Inertia::render('invoices/index', [
            'success' => 'Tagihan berhasil dibuat.',
        ]);
    }

    public function show(Invoice $invoice)
    {
        $invoice->load(['tenancy.user', 'tenancy.room', 'payments']);
        return Inertia::render('invoices/show', [
            'invoice' => $invoice,
        ]);
    }

    public function edit(Invoice $invoice)
    {
        $tenancies = Tenancy::with(['user', 'room'])->get();
        return Inertia::render('invoices/edit', [
            'invoice' => $invoice,
            'tenancies' => $tenancies,
        ]);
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

        // return redirect()->route('invoices.index')->with('success', 'Tagihan berhasil diperbarui.');
        return Inertia::render('invoices/index', [
            'success' => 'Tagihan berhasil diperbarui.',
        ]);
    }

    public function destroy(Invoice $invoice)
    {
        $invoice->delete();
        // return redirect()->route('invoices.index')->with('success', 'Tagihan berhasil dihapus.');
        return Inertia::render('invoices/index', [
            'success' => 'Tagihan berhasil dihapus.',
        ]);
    }
}
