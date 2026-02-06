<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreServiceRequest;
use App\Http\Requests\UpdateServiceRequest;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ServiceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->query('user_id') ?? $request->user()?->id;
        $services = Service::when($userId, fn($q) => $q->where('user_id', $userId))
            ->withCount('bookings')
            ->get();
        return ServiceResource::collection($services)->response();
    }

    public function store(StoreServiceRequest $request): JsonResponse
    {
        $data = $request->validated();
        $service = Service::create([
            ...$data,
            'user_id' => $data['user_id'] ?? $request->user()?->id,
        ]);
        return (new ServiceResource($service))->response()->setStatusCode(201);
    }

    public function update(UpdateServiceRequest $request, Service $service): JsonResponse
    {
        Gate::authorize('update', $service);
        
        $service->update($request->validated());
        return (new ServiceResource($service))->response();
    }

    public function destroy(Service $service): JsonResponse
    {
        Gate::authorize('delete', $service);
        
        $service->delete();
        return response()->json(['message' => 'Service deleted successfully']);
    }
}
