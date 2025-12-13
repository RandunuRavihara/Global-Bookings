import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Globe, Zap, Shield, CreditCard, Calendar } from "lucide-react";
import { Link } from "wouter";
import heroImage from '@assets/generated_images/modern_isometric_saas_dashboard_visualization_with_glassmorphism_elements.png';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="container px-4 mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary/10 text-primary hover:bg-primary/20">
                New: Global Payments Support
              </div>
              <h1 className="text-4xl lg:text-6xl font-heading font-bold tracking-tight text-foreground">
                Bookings made simple. <br />
                <span className="text-primary">Revenue made automatic.</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto lg:mx-0">
                The all-in-one platform for service businesses to manage appointments, accept payments globally, and scale without the busywork.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link href="/dashboard">
                  <Button size="lg" className="h-12 px-8 text-base">Start for free</Button>
                </Link>
                <Link href="/book/demo-user">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-base">View Demo Page</Button>
                </Link>
              </div>
              <div className="pt-4 flex items-center justify-center lg:justify-start gap-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> No credit card required</span>
                <span className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> 14-day free trial</span>
              </div>
            </div>
            <div className="flex-1 relative w-full max-w-xl lg:max-w-none">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-purple-500/20 blur-3xl rounded-full opacity-50 -z-10" />
              <img 
                src={heroImage} 
                alt="Dashboard Preview" 
                className="rounded-2xl shadow-2xl border border-white/20 backdrop-blur-sm w-full h-auto object-cover transform hover:scale-[1.02] transition-transform duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-muted/30">
        <div className="container px-4 mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-heading font-bold mb-4">Everything you need to run your business</h2>
            <p className="text-muted-foreground text-lg">Powerful tools to help you manage bookings, payments, and customers in one place.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Globe className="h-6 w-6 text-primary" />,
                title: "Global Payments",
                desc: "Accept payments from anywhere in the world with integrated Stripe support."
              },
              {
                icon: <Calendar className="h-6 w-6 text-primary" />,
                title: "Smart Scheduling",
                desc: "Set your availability once and let clients book self-service 24/7."
              },
              {
                icon: <Zap className="h-6 w-6 text-primary" />,
                title: "Automated Workflows",
                desc: "Reminders, confirmations, and follow-ups sent automatically."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-background p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
                <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24">
        <div className="container px-4 mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-heading font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-muted-foreground text-lg">Choose the plan that fits your business stage.</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                name: "Free",
                price: "$0",
                desc: "Perfect for getting started",
                features: ["Up to 10 bookings/mo", "Basic booking page", "Email notifications", "Stripe integration"],
                cta: "Start Free",
                popular: false
              },
              {
                name: "Pro",
                price: "$9",
                period: "/month",
                desc: "For growing businesses",
                features: ["Unlimited bookings", "Custom branding", "SMS reminders", "Priority support", "Analytics dashboard"],
                cta: "Get Started",
                popular: true
              },
              {
                name: "Business",
                price: "$29",
                period: "/month",
                desc: "For teams and scaling",
                features: ["Everything in Pro", "Team members", "API access", "White-labeling", "Custom domain"],
                cta: "Contact Sales",
                popular: false
              }
            ].map((plan, i) => (
              <Card key={i} className={`relative flex flex-col ${plan.popular ? 'border-primary shadow-lg scale-105 z-10' : 'border-border'}`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                    MOST POPULAR
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.desc}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="mb-6">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <ul className="space-y-3">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-center gap-3 text-sm">
                        <Check className="h-4 w-4 text-primary shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full" variant={plan.popular ? "default" : "outline"}>
                    {plan.cta}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-12 mt-auto">
        <div className="container px-4 mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="h-6 w-6 bg-primary rounded flex items-center justify-center text-primary-foreground">
                  <Calendar className="h-4 w-4" />
                </div>
                <span className="font-heading font-bold text-lg">BookGlobal</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Empowering service businesses worldwide with simple, powerful tools.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">Features</a></li>
                <li><a href="#" className="hover:text-primary">Pricing</a></li>
                <li><a href="#" className="hover:text-primary">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">About</a></li>
                <li><a href="#" className="hover:text-primary">Blog</a></li>
                <li><a href="#" className="hover:text-primary">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">Privacy</a></li>
                <li><a href="#" className="hover:text-primary">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-12 pt-8 text-center text-sm text-muted-foreground">
            © 2024 BookGlobal Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
