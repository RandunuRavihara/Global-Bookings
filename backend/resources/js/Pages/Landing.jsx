import { Link } from '@inertiajs/react';
import { Calendar, Check, Globe, Rocket, Shield, Sparkles, Zap } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '../Layouts/AppLayout';

export default function Landing() {
  const [subscribing, setSubscribing] = useState('');

  const startSubscription = async (plan) => {
    setSubscribing(plan);
    try {
      const res = await fetch('/subscriptions/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin',
        body: JSON.stringify({ plan }),
      });
      const json = await res.json();
      if (json.checkout_url) {
        window.location.href = json.checkout_url;
      }
    } finally {
      setSubscribing('');
    }
  };

  return (
    <AppLayout>
      <div className="min-h-screen text-slate-900">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.15),transparent_25%),radial-gradient(circle_at_80%_0%,rgba(79,70,229,0.15),transparent_25%)]" />
          <div className="container px-4 mx-auto pt-20 pb-24 relative">
            <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/60 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
                  <Sparkles className="h-4 w-4" /> New: Global payments & subscriptions
                </div>
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                  Bookings that feel premium.
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500">Revenue that runs itself.</span>
                </h1>
                <p className="text-lg text-slate-600 max-w-2xl">
                  BookGlobal gives your service business a polished booking experience, automated reminders, and global Stripe payments—without plugins or duct tape.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href="/register" className="inline-flex h-12 px-8 items-center justify-center rounded-lg bg-blue-600 text-white text-base font-semibold shadow-lg shadow-blue-600/20 hover:translate-y-px transition-transform">Start for free</Link>
                  <Link href="/book/demo-user" className="inline-flex h-12 px-8 items-center justify-center rounded-lg border border-slate-200 text-base font-semibold hover:bg-white shadow-sm">See live demo</Link>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-blue-600" /> No credit card</span>
                  <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-blue-600" /> 14-day free trial</span>
                  <span className="inline-flex items-center gap-2"><Shield className="h-4 w-4 text-blue-600" /> Secure Stripe checkout</span>
                </div>
              </div>
              <div className="relative">
                <div className="absolute -inset-6 bg-gradient-to-tr from-blue-200/60 via-white to-indigo-200/40 blur-3xl rounded-full opacity-70" />
                <div className="relative rounded-2xl border border-white/40 shadow-2xl bg-white/80 backdrop-blur overflow-hidden">
                  <div className="px-6 py-4 border-b flex items-center justify-between bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-900 text-white">
                    <div className="flex items-center gap-2 font-semibold"><Calendar className="h-5 w-5" /> Bookings</div>
                    <span className="text-sm bg-white/20 px-3 py-1 rounded-full">Live</span>
                  </div>
                  <div className="p-6 space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3">
                        <div>
                          <div className="font-semibold text-slate-900">Strategy Session</div>
                          <p className="text-sm text-slate-600">Jun 2 • 45 mins • $120.00</p>
                        </div>
                        <span className="text-xs px-3 py-1 rounded-full bg-green-100 text-green-700">Confirmed</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container px-4 mx-auto">
            <div className="grid lg:grid-cols-[0.7fr_1fr] gap-10 items-center">
              <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.15em] text-blue-700">Platform highlights</p>
                <h2 className="text-3xl font-bold">Run your bookings like a product, not a calendar.</h2>
                <p className="text-slate-600 text-lg">Launch a beautiful booking page, sell paid sessions or subscriptions, and automate confirmations—so you can focus on the work, not the workflow.</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[{ icon: Globe, title: 'Global payments', desc: 'Stripe built in with local currency support.' }, { icon: Rocket, title: 'Fast setup', desc: 'Create services and go live in minutes.' }, { icon: Zap, title: 'Automation', desc: 'Reminders, confirmations, receipts by default.' }, { icon: Shield, title: 'Secure', desc: 'PCI compliant checkout and webhooks.' }].map((item, i) => (
                    <div key={i} className="rounded-xl border bg-white/80 p-4 flex gap-3 shadow-sm">
                      <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-700 grid place-items-center">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-semibold">{item.title}</div>
                        <p className="text-sm text-slate-600">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {[{ title: 'Self-serve booking links', copy: 'Share a single link with time zones and availability baked in.', accent: 'from-blue-500/10' }, { title: 'Subscriptions', copy: 'Offer memberships or retainers with auto-renew.', accent: 'from-indigo-500/10' }, { title: 'Email receipts', copy: 'Send confirmations and receipts instantly.', accent: 'from-emerald-500/10' }, { title: 'Analytics', copy: 'Track conversion and revenue in one place.', accent: 'from-amber-500/10' }].map((card, i) => (
                  <div key={i} className={`rounded-2xl border bg-gradient-to-br ${card.accent} to-white p-5 shadow-sm`}> 
                    <div className="text-sm font-semibold text-slate-500">{card.title}</div>
                    <p className="mt-2 text-slate-800 font-medium">{card.copy}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-white">
          <div className="container px-4 mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-3xl font-bold mb-3">Simple, transparent pricing</h2>
              <p className="text-slate-600 text-lg">Launch free, upgrade when you grow.</p>
            </div>
            <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {[
                { name: 'Free', price: '$0', period: '', desc: 'Start with essentials', features: ['Up to 10 bookings/mo', 'Booking page', 'Email notifications'], cta: 'Start Free', popular: false, planKey: 'free' },
                { name: 'Pro', price: '$9', period: '/month', desc: 'Best for solos', features: ['Unlimited bookings', 'Custom branding', 'Reminders + receipts', 'Priority support'], cta: 'Get Pro', popular: true, planKey: 'pro' },
                { name: 'Business', price: '$29', period: '/month', desc: 'For teams', features: ['Everything in Pro', 'Team members', 'API access', 'Custom domain'], cta: 'Talk to us', popular: false, planKey: 'business' },
              ].map((plan, i) => (
                <div key={i} className={`relative flex flex-col rounded-2xl border ${plan.popular ? 'border-blue-600 shadow-xl shadow-blue-600/10' : 'border-slate-200 shadow-sm'} bg-white`}> 
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      MOST PICKED
                    </div>
                  )}
                  <div className="p-6 space-y-2">
                    <div className="text-xl font-semibold">{plan.name}</div>
                    <div className="text-slate-600">{plan.desc}</div>
                  </div>
                  <div className="px-6 pb-6">
                    <div className="mb-6 flex items-baseline gap-1">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      <span className="text-slate-500">{plan.period}</span>
                    </div>
                    <ul className="space-y-3">
                      {plan.features.map((feature, j) => (
                        <li key={j} className="flex items-center gap-3 text-sm text-slate-700">
                          <Check className="h-4 w-4 text-blue-600 shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-6 mt-auto">
                    <button
                      onClick={() => plan.planKey !== 'free' && startSubscription(plan.planKey)}
                      className={`w-full h-11 rounded-md font-semibold transition ${plan.popular ? 'bg-blue-600 text-white hover:brightness-95' : 'border border-slate-300 hover:bg-slate-50'}`}
                      disabled={plan.planKey !== 'free' && subscribing === plan.planKey}
                    >
                      {subscribing === plan.planKey ? 'Redirecting...' : plan.cta}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="bg-slate-900 text-slate-200 py-12 mt-auto">
          <div className="container px-4 mx-auto">
            <div className="grid md:grid-cols-4 gap-8">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="h-9 w-9 bg-white/10 rounded-xl grid place-items-center text-white">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <span className="font-bold text-lg">BookGlobal</span>
                </div>
                <p className="text-sm text-slate-300">
                  Booking and payments made effortless for modern service businesses.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Product</h4>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li><a href="#" className="hover:text-white">Features</a></li>
                  <li><a href="#" className="hover:text-white">Pricing</a></li>
                  <li><a href="#" className="hover:text-white">Integrations</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Company</h4>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li><a href="#" className="hover:text-white">About</a></li>
                  <li><a href="#" className="hover:text-white">Blog</a></li>
                  <li><a href="#" className="hover:text-white">Careers</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Legal</h4>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li><a href="#" className="hover:text-white">Privacy</a></li>
                  <li><a href="#" className="hover:text-white">Terms</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-slate-800 mt-10 pt-6 text-center text-sm text-slate-400">
              © 2024 BookGlobal Inc. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
    </AppLayout>
  );
}
