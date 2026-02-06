<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Models\Service;
use App\Mail\BookingConfirmation;
use App\Services\BookingService;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;

class PaymentController extends Controller
{
    public function __construct(
        protected BookingService $bookingService,
        protected PaymentService $paymentService
    ) {}

    private function successUrl(): string
    {
        return URL::to('/checkout/success?session_id={CHECKOUT_SESSION_ID}');
    }

    private function cancelUrl(): string
    {
        return URL::to('/checkout/cancel?session_id={CHECKOUT_SESSION_ID}');
    }

    /**
     * Create a booking and a Stripe Checkout session, returning the redirect URL.
     */
    public function createBookingCheckout(StoreBookingRequest $request): JsonResponse
    {
        $data = $request->validated();

        // Use BookingService to create booking with validation
        $result = $this->bookingService->createBooking($data);
        
        if (!$result['success']) {
            return response()->json(['error' => $result['error']], 400);
        }

        $booking = $result['booking'];

        if (!$this->paymentService->isConfigured()) {
            return response()->json(['error' => 'Stripe is not configured'], 500);
        }

        $checkoutResult = $this->paymentService->createBookingCheckout(
            $booking,
            $this->successUrl(),
            $this->cancelUrl()
        );

        if (!$checkoutResult['success']) {
            return response()->json(['error' => $checkoutResult['error']], 500);
        }

        return response()->json([
            'checkout_url' => $checkoutResult['session']->url,
            'booking_id' => $booking->id,
        ], 201);
    }

    /**
     * Start a subscription checkout using pre-configured Stripe price IDs.
     */
    public function createSubscriptionCheckout(Request $request): JsonResponse
    {
        $plan = $request->input('plan');

        $result = $this->paymentService->createSubscriptionCheckout(
            $plan,
            $this->successUrl(),
            $this->cancelUrl()
        );

        if (!$result['success']) {
            $statusCode = $result['error'] === 'Stripe is not configured' ? 500 : 400;
            return response()->json(['error' => $result['error']], $statusCode);
        }

        return response()->json([
            'checkout_url' => $result['session']->url,
            'plan' => $plan,
        ]);
    }

    /**
     * Handle Stripe webhooks to mark bookings paid.
     */
    public function webhook(Request $request): JsonResponse
    {
        $payload = $request->getContent();
        $signature = $request->header('Stripe-Signature');
        $secret = config('services.stripe.webhook_secret');

        try {
            $event = Webhook::constructEvent($payload, $signature, $secret);
        } catch (SignatureVerificationException $e) {
            Log::warning('Stripe webhook signature verification failed', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Invalid signature'], 400);
        } catch (\UnexpectedValueException $e) {
            return response()->json(['error' => 'Invalid payload'], 400);
        }

        if ($event->type === 'checkout.session.completed') {
            $session = $event->data->object;
            $bookingId = $session->metadata->booking_id ?? null;

            if ($bookingId) {
                $booking = Booking::find($bookingId);
                if ($booking) {
                    $booking->update([
                        'payment_status' => 'paid',
                        'status' => 'confirmed',
                        'stripe_payment_intent_id' => $session->payment_intent ?? null,
                    ]);

                    // Queue emails for better performance
                    Mail::to($booking->client_email)->queue(new BookingConfirmation($booking));
                    if ($booking->service?->user?->email) {
                        Mail::to($booking->service->user->email)->queue(new BookingConfirmation($booking));
                    }
                }
            }
        }

        return response()->json(['received' => true]);
    }
}
