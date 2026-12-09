<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Invoice;
use App\Models\Tenancy;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;


class InvoiceController extends Controller
{
    public function index(): Response
    {
        $invoices = Invoice::with(['tenancy.user', 'tenancy.room', 'payments'])
            ->latest()
            ->get();

        $tenancies = Tenancy::with(['user', 'room'])
            ->whereRaw('"is_active" = true')
            ->get();

        return Inertia::render('invoices/index', [
            'invoices' => $invoices,
            'tenancies' => $tenancies,
        ]);
    }

    public function store(StoreInvoiceRequest $request): RedirectResponse
    {
        Invoice::create($request->validated());

        return back()->with('success', 'Invoice created.');
    }

    public function update(UpdateInvoiceRequest $request, Invoice $invoice): RedirectResponse
    {
        $invoice->update($request->validated());

        return back()->with('success', 'Invoice updated.');
    }

    public function destroy(Invoice $invoice): RedirectResponse
    {
        $invoice->delete();

        return back()->with('success', 'Invoice deleted.');
    }
}
