<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InvoiceController extends Controller
{
    private const STATUSES = ['unpaid', 'pending_verification', 'paid', 'overdue'];

    public function index(Request $request): Response
    {
        $user =$request->user();
        $isOwner =$user->role === 'owner';
        $statusFilter =$request->string('status')->toString();

        $baseQuery = Invoice::query();
        if (! $isOwner) {$baseQuery->whereHas('tenancy', function ($query) use ($user) {
                $query->where('user_id',$user->id);
            });
        }

        $summary = [
            'total_count' => (clone $baseQuery)->count(),
            'unpaid_amount' => (int) (clone $baseQuery)->whereIn('status', ['unpaid', 'overdue'])->sum('amount'),
            'pending_count' => (clone $baseQuery)->where('status', 'pending_verification')->count(),
            'paid_amount' => (int) (clone $baseQuery)->where('status', 'paid')->sum('amount'),
        ];

        $invoicesQuery = (clone$baseQuery)
            ->with(['tenancy.user', 'tenancy.room', 'items.facility', 'payments'])
            ->latest('period')
            ->latest('id');

        if ($statusFilter !== '' && in_array($statusFilter, self::STATUSES, true)) {
            $invoicesQuery->where('status',$statusFilter);
        }

        return Inertia::render('invoices/index', [
            'invoices' => $invoicesQuery->paginate(10)->withQueryString(),
            'tenancies' => $isOwner
                ? Tenancy::with(['user', 'room'])->whereRaw('is_active IS TRUE')->get()
                : [],
            'facilities' => $isOwner
                ? Facility::whereRaw('is_active IS TRUE')->orderBy('name')->get(['id', 'name', 'price', 'description'])
                : [],
            'summary' => $summary,
            'isOwner' => $isOwner,
            'filters' => [
                'status' => in_array($statusFilter, self::STATUSES, true) ?$statusFilter : '',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated =$request->validate([
            'tenancy_id' => ['required', 'integer', 'exists:tenancies,id'],
            'period' => ['required', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
            'due_date' => ['required', 'date'],
            'base_amount' => ['required', 'integer', 'min:0'],
            'facility_ids' => ['nullable', 'array'],
            'facility_ids.*' => ['integer', 'distinct', 'exists:facilities,id'],
        ]);

        $exists = Invoice::where('tenancy_id',$validated['tenancy_id'])
            ->where('period', $validated['period'])
            ->exists();

        if ($exists) {
            return back()
                ->withErrors(['period' => 'Tagihan untuk penghuni dan periode tersebut sudah ada.'])
                ->withInput();
        }

        DB::transaction(function () use ($validated) {
            $tenancy = Tenancy::with('room')->findOrFail($validated['tenancy_id']);
            $facilityIds =$validated['facility_ids'] ?? [];
            $facilities = empty($facilityIds)
                ? collect()
                : Facility::whereIn('id', $facilityIds)->orderBy('name')->get();

            $baseAmount = (int) $validated['base_amount'];$totalAmount = $baseAmount + (int)$facilities->sum('price');

            $invoice = Invoice::create([
                'tenancy_id' => $tenancy->id,
                'period' => $validated['period'],
                'amount' => $totalAmount,
                'due_date' => $validated['due_date'],
                'status' => 'unpaid',
            ]);

            $this->syncItems($invoice,$tenancy, $baseAmount,$facilities);
        });

        return redirect()
            ->route('invoices.index')
            ->with('success', 'Tagihan berhasil dibuat.');
    }

    public function update(Request $request, Invoice$invoice): RedirectResponse
    {
        $validated =$request->validate([
            'period' => ['required', 'regex:/^\d{4}-(0[1-9]|1[0-2])$/'],
            'due_date' => ['required', 'date'],
            'base_amount' => ['required', 'integer', 'min:0'],
            'facility_ids' => ['nullable', 'array'],
            'facility_ids.*' => ['integer', 'distinct', 'exists:facilities,id'],
            'status' => ['required', Rule::in(self::STATUSES)],
        ]);

        $duplicate = Invoice::where('tenancy_id',$invoice->tenancy_id)
            ->where('period', $validated['period'])
            ->where('id', '!=', $invoice->id)
            ->exists();

        if ($duplicate) {
            return back()
                ->withErrors(['period' => 'Tagihan untuk penghuni dan periode tersebut sudah ada.'])
                ->withInput();
        }

        DB::transaction(function () use ($validated, $invoice) {$invoice->load('tenancy.room');
            $facilityIds =$validated['facility_ids'] ?? [];
            $facilities = empty($facilityIds)
                ? collect()
                : Facility::whereIn('id', $facilityIds)->orderBy('name')->get();

            $baseAmount = (int) $validated['base_amount'];$totalAmount = $baseAmount + (int)$facilities->sum('price');

            $invoice->update([
                'period' => $validated['period'],
                'due_date' => $validated['due_date'],
                'amount' => $totalAmount,
                'status' => $validated['status'],
            ]);

            $invoice->items()->delete();$this->syncItems($invoice,$invoice->tenancy, $baseAmount,$facilities);
        });

        return redirect()
            ->route('invoices.index')
            ->with('success', 'Tagihan berhasil diperbarui.');
    }

    public function destroy(Invoice $invoice): RedirectResponse
    {
        DB::transaction(function () use ($invoice) {$invoice->delete();
        });

        return redirect()
            ->route('invoices.index')
            ->with('success', 'Tagihan berhasil dihapus.');
    }

    public function generate(): RedirectResponse
    {
        Artisan::call('invoices:generate');
        $message = trim(Artisan::output());

        return redirect()
            ->route('invoices.index')
            ->with('success', $message !== '' ?$message : 'Proses generate tagihan selesai.');
    }

    private function syncItems(Invoice $invoice, ?Tenancy $tenancy, int $baseAmount, $facilities): void
    {
        $room = $tenancy?->room;
        $roomLabel = $room?->room_number ?? $room?->number ?? $room?->name ?? ('#' . ($room?->id ?? '-'));

        if ($baseAmount > 0 || $facilities->isEmpty()) {
            InvoiceItem::create([
                'invoice_id' => $invoice->id,
                'facility_id' => null,
                'description' => 'Sewa Kamar ' . $roomLabel,
                'amount' => $baseAmount,
            ]);
        }

        foreach ($facilities as $facility) {
            InvoiceItem::create([
                'invoice_id' => $invoice->id,
                'facility_id' => $facility->id,
                'description' => $facility->name,
                'amount' => (int) $facility->price,
            ]);
        }
    }
}