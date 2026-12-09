<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Response;
use Inertia\Inertia;

class PaymentController extends Controller
{
    public function index(): Response {
        return Inertia::render('payments/index');
    }
}
