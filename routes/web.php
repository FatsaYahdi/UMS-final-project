<?php

use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FacilityController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::resource('payments', PaymentController::class)->except(['show', 'create', 'edit']);

    Route::middleware(['role:owner'])->group(function () {
        Route::get('tenancies', function () {
            return Inertia::render('tenancies/index');
        })->name('tenancies');

        Route::resource('rooms', RoomController::class)->except(['show', 'create', 'edit']);

        Route::resource('facilities', FacilityController::class)->except(['show', 'create', 'edit']);

        Route::resource('invoices', InvoiceController::class)->except(['show', 'create', 'edit']);

        Route::get('incomes', function () {
            return Inertia::render('incomes/index');
        })->name('incomes');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
