<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAvailabilityRequest;
use App\Http\Resources\AvailabilityResource;
use App\Models\Availability;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class AvailabilityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->query('user_id') ?? $request->user()?->id;
        $availability = Availability::when($userId, fn($q) => $q->where('user_id', $userId))->get();
        return AvailabilityResource::collection($availability)->response();
    }

    public function store(StoreAvailabilityRequest $request): JsonResponse
    {
        $avail = Availability::create($request->validated());
        return (new AvailabilityResource($avail))->response()->setStatusCode(201);
    }

    public function update(StoreAvailabilityRequest $request, Availability $availability): JsonResponse
    {
        Gate::authorize('update', $availability);
        
        $availability->update($request->validated());
        return (new AvailabilityResource($availability))->response();
    }

    public function destroy(Availability $availability): JsonResponse
    {
        Gate::authorize('delete', $availability);
        
        $availability->delete();
        return response()->json(['message' => 'Availability deleted successfully']);
    }
}
