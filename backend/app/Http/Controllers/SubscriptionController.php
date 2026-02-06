<?php

namespace App\Http\Controllers;

use App\Models\SubscriptionPlan;
use App\Models\User;
use App\Models\UserSubscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Stripe\Stripe;
use Stripe\Checkout\Session as StripeSession;

class SubscriptionController extends Controller
{
    /**
     * Show pricing page with all plans
     */
    public function index()
    {
        $plans = SubscriptionPlan::where('is_active', true)->get();
        /** @var User|null $user */
        $user = Auth::user();
        $currentPlan = $user?->getCurrentPlan();

        return Inertia::render('Pricing', [
            'plans' => $plans,
            'currentPlan' => $currentPlan,
        ]);
    }

    /**
     * Create checkout session for a plan
     */
    public function checkout(Request $request)
    {
        $request->validate([
            'plan_id' => 'required|exists:subscription_plans,id',
            'billing_cycle' => 'required|in:monthly,yearly',
        ]);

        /** @var User $user */
        $user = Auth::user();
        $plan = SubscriptionPlan::findOrFail($request->plan_id);

        // Free plan - just activate it
        if ($plan->isFree()) {
            return $this->activateFreePlan($user, $plan);
        }

        // Check Stripe configuration
        $stripeSecret = config('services.stripe.secret');
        if (!$stripeSecret) {
            return response()->json(['error' => 'Stripe is not configured'], 500);
        }

        Stripe::setApiKey($stripeSecret);

        // Get the correct price based on billing cycle
        $priceId = $request->billing_cycle === 'yearly' 
            ? config("services.stripe.prices.{$plan->name}_yearly")
            : config("services.stripe.prices.{$plan->name}_monthly");

        if (!$priceId) {
            return response()->json(['error' => 'Price not configured for this plan'], 400);
        }

        try {
            $session = StripeSession::create([
                'customer_email' => $user->email,
                'payment_method_types' => ['card'],
                'line_items' => [[
                    'price' => $priceId,
                    'quantity' => 1,
                ]],
                'mode' => 'subscription',
                'success_url' => route('subscription.success') . '?session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => route('pricing'),
                'metadata' => [
                    'user_id' => $user->id,
                    'plan_id' => $plan->id,
                    'billing_cycle' => $request->billing_cycle,
                ],
            ]);

            return response()->json(['checkout_url' => $session->url]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /**
     * Handle successful subscription
     */
    public function success(Request $request)
    {
        $sessionId = $request->get('session_id');
        
        if ($sessionId) {
            $stripeSecret = config('services.stripe.secret');
            if ($stripeSecret) {
                Stripe::setApiKey($stripeSecret);
                
                try {
                    $session = StripeSession::retrieve($sessionId);
                    /** @var User $user */
                    $user = Auth::user();
                    
                    if ($session->metadata->user_id === $user->id) {
                        $plan = SubscriptionPlan::find($session->metadata->plan_id);
                        
                        if ($plan) {
                            // Create subscription record
                            UserSubscription::create([
                                'user_id' => $user->id,
                                'plan_id' => $plan->id,
                                'stripe_subscription_id' => $session->subscription,
                                'stripe_customer_id' => $session->customer,
                                'status' => 'active',
                                'billing_cycle' => $session->metadata->billing_cycle,
                                'starts_at' => now(),
                                'ends_at' => $session->metadata->billing_cycle === 'yearly' 
                                    ? now()->addYear() 
                                    : now()->addMonth(),
                            ]);

                            // Update user subscription tier
                            $user->update([
                                'subscription_tier' => $plan->name,
                                'show_ads' => $plan->has_ads,
                            ]);

                            // Extend CV visibility
                            $user->extendCvVisibility($plan->cv_visibility_months);
                        }
                    }
                } catch (\Exception $e) {
                    // Log error but don't fail
                }
            }
        }

        return redirect()->route('dashboard')->with('success', 'Subscription activated successfully!');
    }

    /**
     * Activate free plan
     */
    protected function activateFreePlan(User $user, SubscriptionPlan $plan)
    {
        // Cancel any existing subscriptions
        UserSubscription::where('user_id', $user->id)
            ->where('status', 'active')
            ->update(['status' => 'cancelled', 'cancelled_at' => now()]);

        // Create free subscription
        UserSubscription::create([
            'user_id' => $user->id,
            'plan_id' => $plan->id,
            'status' => 'active',
            'billing_cycle' => 'monthly',
            'starts_at' => now(),
            'ends_at' => now()->addMonth(),
        ]);

        // Update user
        $user->update([
            'subscription_tier' => 'free',
            'show_ads' => true,
        ]);

        // Set CV visibility for 1 month
        $user->extendCvVisibility(1);

        return response()->json(['success' => true, 'message' => 'Free plan activated']);
    }

    /**
     * Cancel subscription
     */
    public function cancel(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();
        $subscription = $user->activeSubscription;

        if (!$subscription) {
            return response()->json(['error' => 'No active subscription'], 400);
        }

        // If Stripe subscription, cancel it
        if ($subscription->stripe_subscription_id) {
            $stripeSecret = config('services.stripe.secret');
            if ($stripeSecret) {
                Stripe::setApiKey($stripeSecret);
                
                try {
                    $stripeSubscription = \Stripe\Subscription::retrieve($subscription->stripe_subscription_id);
                    $stripeSubscription->cancel();
                } catch (\Exception $e) {
                    // Log error but continue
                }
            }
        }

        $subscription->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        // Downgrade to free
        $user->update([
            'subscription_tier' => 'free',
            'show_ads' => true,
        ]);

        return response()->json(['success' => true, 'message' => 'Subscription cancelled']);
    }

    /**
     * Get current subscription status
     */
    public function status()
    {
        /** @var User $user */
        $user = Auth::user();
        $subscription = $user->activeSubscription;
        $plan = $subscription?->plan;

        return response()->json([
            'has_subscription' => $subscription !== null,
            'subscription' => $subscription,
            'plan' => $plan,
            'tier' => $user->subscription_tier,
            'cv_visible_until' => $user->cv_visible_until,
            'can_create_ads' => $user->canCreateAds(),
            'should_see_ads' => $user->shouldSeeAds(),
        ]);
    }
}
