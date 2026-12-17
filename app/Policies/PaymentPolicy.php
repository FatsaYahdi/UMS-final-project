<?php

namespace App\Policies;

use App\Models\Payment;
use App\Models\User;

class PaymentPolicy
{
    /**
     * Owner dan tenant boleh membuka halaman daftar pembayaran
     * (filtering data milik tenant sudah ditangani di PaymentController@index).
     */
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['owner', 'tenant'], true);
    }

    /**
     * Owner boleh melihat semua pembayaran; tenant hanya miliknya sendiri.
     */
    public function view(User $user, Payment $payment): bool
    {
        return $user->role === 'owner'
            || $payment->invoice?->tenancy?->user_id === $user->id;
    }

    /**
     * Owner dan tenant boleh mengirim bukti pembayaran
     * (kepemilikan invoice tetap divalidasi di PaymentController@store).
     */
    public function create(User $user): bool
    {
        return in_array($user->role, ['owner', 'tenant'], true);
    }

    /**
     * Owner boleh memperbarui pembayaran; tenant hanya miliknya yang masih pending.
     */
    public function update(User $user, Payment $payment): bool
    {
        if ($user->role === 'owner') {
            return true;
        }

        return $payment->invoice?->tenancy?->user_id === $user->id
            && $payment->status === 'pending';
    }

    /**
     * Owner boleh menghapus pembayaran; tenant hanya miliknya yang masih pending.
     */
    public function delete(User $user, Payment $payment): bool
    {
        if ($user->role === 'owner') {
            return true;
        }

        return $payment->invoice?->tenancy?->user_id === $user->id
            && $payment->status === 'pending';
    }

    /**
     * Hanya owner yang boleh memverifikasi (approve/reject) pembayaran.
     */
    public function verify(User $user, Payment $payment): bool
    {
        return $user->role === 'owner';
    }

    public function restore(User $user, Payment $payment): bool
    {
        return $user->role === 'owner';
    }

    public function forceDelete(User $user, Payment $payment): bool
    {
        return $user->role === 'owner';
    }
}