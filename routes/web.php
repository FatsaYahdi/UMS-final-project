<?php

use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\TenancyController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FacilityController;
use App\Http\Controllers\IncomeReportController;
use App\Http\Controllers\NotificationController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // Dashboard otomatis redirect berdasarkan role (owner / tenant)
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Notifikasi (Header Lonceng) - dapat diakses oleh owner & tenant
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.readAll');

    // CRUD Payments - dapat diakses oleh owner & tenant (hak akses diatur PaymentPolicy)
    Route::resource('payments', PaymentController::class)->except(['show', 'create', 'edit']);

    // Halaman Invoices - tenant hanya melihat tagihannya sendiri (filter di controller)
    Route::get('invoices', [InvoiceController::class, 'index'])->name('invoices.index');

    // Rute Khusus Owner
    Route::middleware(['role:owner'])->group(function () {
        // CRUD Facilities & Biaya Tambahan
        Route::resource('facilities', FacilityController::class)->except(['create', 'show', 'edit']);

        // Laporan Pendapatan Bulanan & Ekspor PDF
        Route::get('incomes', [IncomeReportController::class, 'index'])->name('incomes');
        Route::get('incomes/export-pdf', [IncomeReportController::class, 'exportPdf'])->name('incomes.exportPdf');

        // CRUD Rooms
        Route::resource('rooms', RoomController::class)->except(['show', 'create', 'edit']);

        // CRUD Invoices & Generate Bulanan (khusus owner)
        Route::post('invoices/generate', [InvoiceController::class, 'generate'])->name('invoices.generate');
        Route::resource('invoices', InvoiceController::class)->only(['store', 'update', 'destroy']);

        // CRUD Tenancies
        Route::get('tenancies', [TenancyController::class, 'index'])->name('tenancies');
        Route::resource('tenancies', TenancyController::class)->only(['store', 'update', 'destroy']);

        // Verifikasi Pembayaran (approve / reject) - khusus owner
        Route::patch('payments/{payment}/verify', [PaymentController::class, 'verify'])->name('payments.verify');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';