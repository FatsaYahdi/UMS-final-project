<?php

namespace App\Http\Requests;

use App\Models\Tenancy;
use Carbon\Carbon;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateTenancyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'owner';
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'room_id' => ['sometimes', 'required', 'integer', 'exists:rooms,id'],
            'start_date' => ['sometimes', 'required', 'date'],
            'end_date' => ['nullable', 'date'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->has('start_date')) {
                    return;
                }

                if ($validator->errors()->has('end_date')) {
                    return;
                }

                /** @var Tenancy|null $tenancy */
                $tenancy = $this->route('tenancy');
                $startDate = $this->input('start_date') ?? $tenancy?->start_date?->toDateString();
                $endDate = $this->input('end_date');

                if ($startDate && $endDate && Carbon::parse($endDate)->lt(Carbon::parse($startDate))) {
                    $validator->errors()->add('end_date', 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.');
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'room_id.exists' => 'Kamar tidak ditemukan.',
            'start_date.date' => 'Format tanggal mulai tidak valid.',
            'end_date.date' => 'Format tanggal selesai tidak valid.',
        ];
    }
}
