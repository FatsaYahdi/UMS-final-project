<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTenancyRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;


class TenancyController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('tenancies/index');
    }

    // TODO: make the store function
    public function store(StoreTenancyRequest $request) : RedirectResponse
    {
        return redirect()->route('tenancies.index');
    }

    public function show($id)
    {

    }

    // TODO: make the update function
    public function update(Request $request, $id): RedirectResponse
    {
        return redirect()->route('tenancies.index');
    }

    // TODO: make the destroy function
    public function destroy($id): RedirectResponse
    {
        return redirect()->route('tenancies.index');
    }

}
