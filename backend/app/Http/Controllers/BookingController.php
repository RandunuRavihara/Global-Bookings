<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBookingRequest;
use App\Http\Requests\UpdateBookingStatusRequest;
use App\Http\Resources\BookingResource;
use App\Mail\BookingCancelled;
use App\Mail\BookingConfirmation;
use App\Models\Booking;
use App\Models\Service;
use App\Services\BookingService;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;

class BookingController extends Controller
{
    public function __construct(
        protected BookingService $bookingService,
        protected PaymentService $paymentService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $userId = $request->query('user_id') ?? $request->user()?->id;
        
        $query = Booking::when($userId, fn($q) => $q->where('user_id', $userId))
            ->with(['service', 'user']);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->query('status'));
        }

        // Filter by payment status
        if ($request->has('payment_status')) {
            $query->where('payment_status', $request->query('payment_status'));
        }

        // Filter by date range
        if ($request->has('from_date')) {
            $query->whereDate('booking_date', '>=', $request->query('from_date'));
        }
        if ($request->has('to_date')) {
            $query->whereDate('booking_date', '<=', $request->query('to_date'));
        }

        // Sort
        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = $request->query('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Paginate
        $perPage = min((int) $request->query('per_page', 15), 100);
        $bookings = $query->paginate($perPage);

        return BookingResource::collection($bookings)->response();
    }

    public function store(StoreBookingRequest $request): JsonResponse
    {
        $data = $request->validated();
        
        $result = $this->bookingService->createBooking($data);

        if (!$result['success']) {
            return response()->json(['error' => $result['error']], 400);
        }

        $booking = $result['booking'];

        // Queue emails for better performance
        Mail::to($booking->client_email)->queue(new BookingConfirmation($booking));
        if ($booking->service?->user?->email) {
            Mail::to($booking->service->user->email)->queue(new BookingConfirmation($booking));
        }

        return (new BookingResource($booking->load(['service', 'user'])))
            ->response()
            ->setStatusCode(201);
    }

    public function updateStatus(UpdateBookingStatusRequest $request, Booking $booking): JsonResponse
    {
        Gate::authorize('update', $booking);

        $booking->update(['status' => $request->validated('status')]);
        
        return (new BookingResource($booking->load(['service', 'user'])))->response();
    }

    public function cancel(Request $request, Booking $booking): JsonResponse
    {
        // Allow both provider and client (via token) to cancel
        if ($request->user()) {
            Gate::authorize('cancel', $booking);
        }

        $reason = $request->input('reason', '');
        $processRefund = $request->boolean('refund', false);

        $result = $this->bookingService->cancelBooking($booking, $reason, false);

        if (!$result['success']) {
            return response()->json(['error' => $result['error']], 400);
        }

        // Handle refund if requested and booking was paid
        $hasRefund = false;
        if ($processRefund && $booking->payment_status === 'paid') {
            $refundResult = $this->paymentService->refundBooking($booking);
            $hasRefund = $refundResult['success'];
        }

        // Queue cancellation emails
        Mail::to($booking->client_email)->queue(new BookingCancelled($booking, false, $hasRefund));
        if ($booking->user?->email) {
            Mail::to($booking->user->email)->queue(new BookingCancelled($booking, true, $hasRefund));
        }

        return (new BookingResource($booking->fresh()->load(['service', 'user'])))->response();
    }

    public function availableSlots(Request $request, Service $service): JsonResponse
    {
        $request->validate([
            'date' => ['required', 'date', 'after_or_equal:today'],
        ]);

        $date = \Carbon\Carbon::parse($request->query('date'));
        $slots = $this->bookingService->getAvailableSlots($service, $date);

        return response()->json(['slots' => $slots]);
    }
}
