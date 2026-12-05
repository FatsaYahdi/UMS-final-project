<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('invoices', function () {
        return Inertia::render('invoices/index');
    })->name('invoices');

    Route::get('payments', function () {
        return Inertia::render('payments/index');
    })->name('payments');

    Route::get('tenancies', function () {
        return Inertia::render('tenancies/index');
    })->name('tenancies');

    Route::get('rooms', function () {
        return Inertia::render('rooms/index');
    })->name('rooms');

    Route::get('incomes', function () {
        return Inertia::render('incomes/index');
    })->name('incomes');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
