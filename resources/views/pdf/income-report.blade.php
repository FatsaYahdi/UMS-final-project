<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Pendapatan Bulanan - {{ $filters['periodLabel'] }}</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
            color: #1e293b;
            margin: 24px;
        }
        .header {
            border-bottom: 2px solid #4f46e5;
            padding-bottom: 12px;
            margin-bottom: 20px;
        }
        .header h1 {
            margin: 0;
            font-size: 20px;
            color: #1e1b4b;
        }
        .header p {
            margin: 4px 0 0;
            color: #64748b;
            font-size: 11px;
        }
        .summary-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 14px;
            margin-bottom: 20px;
        }
        .summary-table {
            width: 100%;
            border-collapse: collapse;
        }
        .summary-table td {
            padding: 4px 8px;
        }
        .amount-highlight {
            font-size: 16px;
            font-weight: bold;
            color: #059669;
        }
        table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        table.data-table th {
            background-color: #4f46e5;
            color: #ffffff;
            text-align: left;
            padding: 8px 10px;
            font-size: 11px;
        }
        table.data-table td {
            border-bottom: 1px solid #e2e8f0;
            padding: 8px 10px;
            font-size: 11px;
        }
        .text-right {
            text-align: right;
        }
        .footer {
            margin-top: 28px;
            font-size: 10px;
            color: #94a3b8;
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Laporan Pendapatan Bulanan &mdash; Kost App</h1>
        <p>Periode Laporan: <strong>{{ $filters['periodLabel'] }}</strong></p>
    </div>

    <div class="summary-box">
        <table class="summary-table">
            <tr>
                <td><strong>Total Pendapatan Terverifikasi:</strong></td>
                <td class="text-right amount-highlight">
                    Rp {{ number_format($summary['totalIncome'], 0, ',', '.') }}
                </td>
            </tr>
            <tr>
                <td>Jumlah Transaksi Terverifikasi:</td>
                <td class="text-right">{{ $summary['verifiedCount'] }} transaksi</td>
            </tr>
            <tr>
                <td>Transaksi Menunggu Verifikasi:</td>
                <td class="text-right">{{ $summary['pendingCount'] }} transaksi</td>
            </tr>
        </table>
    </div>

    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 35px;">No</th>
                <th>Tanggal Bayar</th>
                <th>ID Tagihan</th>
                <th>Metode</th>
                <th class="text-right">Nominal (Rp)</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($payments as $index => $payment)
                <tr>
                    <td>{{ $index + 1 }}</td>
                    <td>{{ \Illuminate\Support\Carbon::parse($payment->created_at)->format('d/m/Y H:i') }}</td>
                    <td>INV-#{{ $payment->invoice_id ?? $payment->id }}</td>
                    <td style="text-transform: uppercase;">{{ $payment->payment_method ?? 'Transfer' }}</td>
                    <td class="text-right">Rp {{ number_format($payment->amount ?? 0, 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="5" style="text-align: center; padding: 20px; color: #64748b;">
                        Tidak ada transaksi pembayaran terverifikasi pada periode {{ $filters['periodLabel'] }}.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Dicetak otomatis oleh sistem Kost App pada {{ $generatedAt }}
    </div>
</body>
</html>