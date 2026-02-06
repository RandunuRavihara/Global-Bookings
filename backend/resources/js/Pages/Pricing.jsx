import AppLayout from '@/Layouts/AppLayout';
import { Head, router, usePage } from '@inertiajs/react';

export default function Pricing({ plans, currentPlan }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const handleSubscribe = (plan) => {
        if (!user) {
            // Redirect to register
            router.visit('/register');
            return;
        }

        if (plan.slug === 'free') {
            // Activate free plan
            router.post('/subscription/activate-free');
        } else {
            // Checkout paid plan
            router.post('/subscription/checkout', {
                plan_id: plan.id,
                billing_cycle: 'monthly',
            });
        }
    };

    const handleYearlySubscribe = (plan) => {
        if (!user) {
            router.visit('/register');
            return;
        }

        router.post('/subscription/checkout', {
            plan_id: plan.id,
            billing_cycle: 'yearly',
        });
    };

    const freePlan = plans?.find(p => p.slug === 'free');
    const proMonthly = plans?.find(p => p.slug === 'pro_monthly');
    const proYearly = plans?.find(p => p.slug === 'pro_yearly');
    const businessPlan = plans?.find(p => p.slug === 'business');

    const planCards = [
        {
            name: 'Free',
            description: 'Perfect for individuals getting started',
            price: 0,
            period: 'forever',
            plan: freePlan,
            features: [
                { text: 'Create and edit your CV', included: true },
                { text: 'Generate professional CV', included: true },
                { text: '1 month CV visibility', included: true },
                { text: 'Ads shown on CV', included: true, note: true },
                { text: 'Contact feature', included: false },
                { text: 'Custom branding', included: false },
                { text: 'Create advertisements', included: false },
            ],
            buttonText: currentPlan?.slug === 'free' ? 'Current Plan' : 'Get Started Free',
            buttonDisabled: currentPlan?.slug === 'free',
            highlight: false,
        },
        {
            name: 'Pro',
            description: 'For professionals who want more visibility',
            price: proMonthly?.price_monthly || 9.99,
            yearlyPrice: proYearly?.price_yearly || 99.99,
            period: 'month',
            plan: proMonthly,
            yearlyPlan: proYearly,
            features: [
                { text: 'Everything in Free', included: true },
                { text: '6-12 months CV visibility', included: true },
                { text: 'No ads on your CV', included: true },
                { text: 'Contact feature (Premium)', included: true },
                { text: 'Custom branding & colors', included: true },
                { text: 'Priority support', included: true },
                { text: 'Create your own advertisements', included: true },
            ],
            buttonText: currentPlan?.slug?.startsWith('pro') ? 'Current Plan' : 'Upgrade to Pro',
            buttonDisabled: currentPlan?.slug?.startsWith('pro'),
            highlight: true,
        },
        {
            name: 'Business',
            description: 'For teams and businesses',
            price: businessPlan?.price_monthly || 49.99,
            period: 'month',
            plan: businessPlan,
            features: [
                { text: 'Everything in Pro', included: true },
                { text: 'Unlimited CV visibility', included: true },
                { text: 'Add your own ads to the platform', included: true },
                { text: 'Team management', included: true },
                { text: 'Advanced analytics', included: true },
                { text: 'API access', included: true },
                { text: 'Dedicated support', included: true },
            ],
            buttonText: currentPlan?.slug === 'business' ? 'Current Plan' : 'Contact Sales',
            buttonDisabled: currentPlan?.slug === 'business',
            highlight: false,
        },
    ];

    return (
        <AppLayout>
            <Head title="Pricing - Choose Your Plan" />

            <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 py-16 px-4">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-16">
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                            Choose Your Plan
                        </h1>
                        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                            Start free and upgrade as you grow. Get more visibility, features, and opportunities.
                        </p>
                    </div>

                    {/* Pricing Cards */}
                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {planCards.map((card, index) => (
                            <div
                                key={index}
                                className={`relative rounded-2xl p-8 ${
                                    card.highlight
                                        ? 'bg-gradient-to-b from-purple-600 to-purple-800 border-2 border-purple-400 transform scale-105'
                                        : 'bg-gray-800 border border-gray-700'
                                }`}
                            >
                                {card.highlight && (
                                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                        <span className="bg-yellow-400 text-gray-900 text-sm font-bold px-4 py-1 rounded-full">
                                            MOST POPULAR
                                        </span>
                                    </div>
                                )}

                                <div className="text-center mb-8">
                                    <h3 className="text-2xl font-bold text-white mb-2">{card.name}</h3>
                                    <p className="text-gray-300 text-sm">{card.description}</p>
                                </div>

                                <div className="text-center mb-8">
                                    <div className="flex items-baseline justify-center">
                                        <span className="text-4xl font-bold text-white">${card.price}</span>
                                        <span className="text-gray-400 ml-2">/{card.period}</span>
                                    </div>
                                    {card.yearlyPrice && (
                                        <p className="text-sm text-green-400 mt-2">
                                            Save ${((card.price * 12) - card.yearlyPrice).toFixed(2)}/year with annual billing
                                        </p>
                                    )}
                                </div>

                                <ul className="space-y-4 mb-8">
                                    {card.features.map((feature, fIndex) => (
                                        <li key={fIndex} className="flex items-start">
                                            {feature.included ? (
                                                <svg className="w-5 h-5 text-green-400 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            ) : (
                                                <svg className="w-5 h-5 text-gray-500 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                            )}
                                            <span className={`text-sm ${feature.included ? 'text-white' : 'text-gray-500'}`}>
                                                {feature.text}
                                                {feature.note && <span className="text-yellow-400 ml-1">(with ads)</span>}
                                            </span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="space-y-3">
                                    <button
                                        onClick={() => handleSubscribe(card.plan)}
                                        disabled={card.buttonDisabled}
                                        className={`w-full py-3 px-6 rounded-lg font-semibold transition-all ${
                                            card.buttonDisabled
                                                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                                                : card.highlight
                                                    ? 'bg-white text-purple-700 hover:bg-gray-100'
                                                    : 'bg-purple-600 text-white hover:bg-purple-700'
                                        }`}
                                    >
                                        {card.buttonText}
                                    </button>

                                    {card.yearlyPlan && !card.buttonDisabled && (
                                        <button
                                            onClick={() => handleYearlySubscribe(card.yearlyPlan)}
                                            className="w-full py-2 px-6 rounded-lg font-medium text-purple-300 border border-purple-400 hover:bg-purple-900/50 transition-all text-sm"
                                        >
                                            Pay Yearly - Save 17%
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* FAQ Section */}
                    <div className="mt-20 max-w-3xl mx-auto">
                        <h2 className="text-3xl font-bold text-white text-center mb-10">
                            Frequently Asked Questions
                        </h2>

                        <div className="space-y-6">
                            <div className="bg-gray-800 rounded-lg p-6">
                                <h3 className="text-lg font-semibold text-white mb-2">
                                    What happens after my CV visibility expires?
                                </h3>
                                <p className="text-gray-300">
                                    Your CV will be hidden from public search but remains saved in your account. 
                                    You can renew anytime to make it visible again.
                                </p>
                            </div>

                            <div className="bg-gray-800 rounded-lg p-6">
                                <h3 className="text-lg font-semibold text-white mb-2">
                                    Can I create ads with the Pro plan?
                                </h3>
                                <p className="text-gray-300">
                                    Yes! Pro and Business users can create their own advertisements to promote 
                                    their services or products to other users on the platform.
                                </p>
                            </div>

                            <div className="bg-gray-800 rounded-lg p-6">
                                <h3 className="text-lg font-semibold text-white mb-2">
                                    What's the difference between Pro and Business?
                                </h3>
                                <p className="text-gray-300">
                                    Business plan includes everything in Pro plus unlimited CV visibility, 
                                    team management features, and the ability to display your ads across the platform.
                                </p>
                            </div>

                            <div className="bg-gray-800 rounded-lg p-6">
                                <h3 className="text-lg font-semibold text-white mb-2">
                                    Can I cancel anytime?
                                </h3>
                                <p className="text-gray-300">
                                    Yes, you can cancel your subscription at any time. You'll continue to have 
                                    access to paid features until the end of your billing period.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* CTA */}
                    <div className="mt-20 text-center">
                        <p className="text-gray-400">
                            Have questions? <a href="mailto:support@example.com" className="text-purple-400 hover:underline">Contact our team</a>
                        </p>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
