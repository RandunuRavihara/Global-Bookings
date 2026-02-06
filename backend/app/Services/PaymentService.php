<?php

namespace App\Services;

use App\Models\Booking;
use Illuminate\Support\Facades\Log;
use Stripe\StripeClient;
use Stripe\Exception\ApiErrorException;

class PaymentService
{
    private ?StripeClient $stripe = null;

    public function __construct()
    {
        $secret = config('services.stripe.secret');
        if ($secret) {
            $this->stripe = new StripeClient($secret);
        }
    }

    /**
     * Check if Stripe is configured.
     */
    public function isConfigured(): bool
    {
        return $this->stripe !== null;
    }

    /**
     * Get the Stripe client instance.
     */
    public function client(): ?StripeClient
    {
        return $this->stripe;
    }

    /**
     * Create a checkout session for a booking.
     *
     * @param Booking $booking The booking to create checkout for
     * @param string $successUrl Success redirect URL
     * @param string $cancelUrl Cancel redirect URL
     * @return array ['success' => bool, 'session' => \Stripe\Checkout\Session|null, 'error' => string|null]
     */
    public function createBookingCheckout(Booking $booking, string $successUrl, string $cancelUrl): array
    {
        if (!$this->isConfigured()) {
            return ['success' => false, 'session' => null, 'error' => 'Stripe is not configured'];
        }

        try {
            $session = $this->stripe->checkout->sessions->create([
                'mode' => 'payment',
                'customer_email' => $booking->client_email,
                'metadata' => [
                    'booking_id' => $booking->id,
                    'service_id' => $booking->service_id,
                    'user_id' => $booking->user_id,
                ],
                'success_url' => $successUrl,
                'cancel_url' => $cancelUrl,
                'line_items' => [[
                    'quantity' => 1,
                    'price_data' => [
                        'currency' => $booking->currency,
                        'unit_amount' => $booking->amount,
                        'product_data' => [
                            'name' => $booking->service->name,
                            'description' => $booking->service->description,
                        ],
                    ],
                ]],
            ]);

            $booking->update(['stripe_session_id' => $session->id]);

            return ['success' => true, 'session' => $session, 'error' => null];
        } catch (ApiErrorException $e) {
            Log::error('Stripe checkout creation failed', ['error' => $e->getMessage()]);
            return ['success' => false, 'session' => null, 'error' => 'Unable to start checkout'];
        }
    }

    /**
     * Create a subscription checkout session.
     *
     * @param string $plan Plan identifier
     * @param string $successUrl Success redirect URL
     * @param string $cancelUrl Cancel redirect URL
     * @return array ['success' => bool, 'session' => \Stripe\Checkout\Session|null, 'error' => string|null]
     */
    public function createSubscriptionCheckout(string $plan, string $successUrl, string $cancelUrl): array
    {
        if (!$this->isConfigured()) {
            return ['success' => false, 'session' => null, 'error' => 'Stripe is not configured'];
        }

        $priceId = config("services.stripe.prices.{$plan}");
        
        if (!$priceId) {
            return ['success' => false, 'session' => null, 'error' => 'Plan unavailable or not configured'];
        }

        try {
            $session = $this->stripe->checkout->sessions->create([
                'mode' => 'subscription',
                'success_url' => $successUrl,
                'cancel_url' => $cancelUrl,
                'line_items' => [[
                    'price' => $priceId,
                    'quantity' => 1,
                ]],
            ]);

            return ['success' => true, 'session' => $session, 'error' => null];
        } catch (ApiErrorException $e) {
            Log::error('Stripe subscription checkout failed', ['error' => $e->getMessage()]);
            return ['success' => false, 'session' => null, 'error' => 'Unable to start subscription checkout'];
        }
    }

    /**
     * Process a refund for a booking.
     *
     * @param Booking $booking The booking to refund
     * @param int|null $amount Amount to refund in cents (null for full refund)
     * @return array ['success' => bool, 'refund' => \Stripe\Refund|null, 'error' => string|null]
     */
    public function refundBooking(Booking $booking, ?int $amount = null): array
    {
        if (!$booking->stripe_payment_intent_id) {
            return ['success' => false, 'refund' => null, 'error' => 'No payment intent found for this booking'];
        }

        if ($booking->payment_status !== 'paid') {
            return ['success' => false, 'refund' => null, 'error' => 'Booking has not been paid'];
        }

        if (!$this->isConfigured()) {
            return ['success' => false, 'refund' => null, 'error' => 'Stripe is not configured'];
        }

        try {
            $refundParams = ['payment_intent' => $booking->stripe_payment_intent_id];
            
            if ($amount !== null) {
                $refundParams['amount'] = $amount;
            }

            $refund = $this->stripe->refunds->create($refundParams);

            $booking->update([
                'payment_status' => $amount === null ? 'refunded' : 'partially_refunded',
                'refund_amount' => $amount ?? $booking->amount,
                'refunded_at' => now(),
            ]);

            return ['success' => true, 'refund' => $refund, 'error' => null];
        } catch (ApiErrorException $e) {
            Log::error('Stripe refund failed', ['error' => $e->getMessage(), 'booking_id' => $booking->id]);
            return ['success' => false, 'refund' => null, 'error' => 'Unable to process refund'];
        }
    }
}
