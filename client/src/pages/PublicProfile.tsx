import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Calendar, Clock, Globe, Star, CheckCircle, ArrowRight, Mail, Linkedin, Twitter } from "lucide-react";
import { Link } from "wouter";
import profileBg from '@assets/generated_images/professional_personal_branding_background_with_abstract_geometric_shapes.png';

export function PublicProfile() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero / Ad Section */}
      <div className="relative">
        <div className="h-64 md:h-80 w-full overflow-hidden">
          <img 
            src={profileBg} 
            alt="Cover" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>
        
        <div className="container mx-auto px-4 -mt-20 relative">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-6 mb-8">
            <Avatar className="h-32 w-32 border-4 border-background shadow-xl">
              <AvatarFallback className="text-3xl bg-primary text-primary-foreground">JD</AvatarFallback>
            </Avatar>
            <div className="flex-1 pb-2">
              <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground">John Doe</h1>
              <p className="text-lg text-muted-foreground font-medium">Business Strategy Consultant</p>
            </div>
            <div className="flex gap-2 pb-4">
               <Button variant="outline" size="icon" className="rounded-full">
                <Linkedin className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="rounded-full">
                <Twitter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="rounded-full">
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-12">
          
          {/* Main Content: The "Ad" & Resume */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* The "Pitch" */}
            <section className="space-y-4">
              <h2 className="text-3xl font-heading font-bold leading-tight">
                Expert Business Strategy for <span className="text-primary">Growing Startups</span>
              </h2>
              <p className="text-xl text-muted-foreground leading-relaxed">
                I help founders navigate the complex world of scaling operations and securing funding. 
                Whether you're pre-seed or Series B, I provide the roadmap you need to reach your next milestone.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {["Strategic Planning", "Financial Analysis", "Market Research", "Fundraising", "Operations"].map((skill) => (
                  <Badge key={skill} variant="secondary" className="px-3 py-1 text-sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </section>

            <Separator />

            {/* Resume / Bio */}
            <section className="space-y-6">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" /> Experience & Bio
              </h3>
              <div className="prose prose-slate max-w-none text-muted-foreground">
                <p>
                  With over 10 years of experience in the startup ecosystem, I've helped 50+ companies raise over $100M in funding. 
                  My approach is data-driven, practical, and tailored to your specific market conditions.
                </p>
                <p>
                  Previously, I was a VP of Operations at TechGiant, where I scaled the team from 10 to 150 employees in 18 months. 
                  Before that, I worked as a Senior Analyst at FinanceCorp, specializing in M&A for tech sector.
                </p>
              </div>
            </section>

            {/* Testimonials */}
             <section className="space-y-6">
              <h3 className="text-xl font-bold">What Clients Say</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { text: "John's insights were instrumental in closing our Series A round. Highly recommended!", author: "Sarah C., CEO of TechFlow" },
                  { text: "The best investment we made this year. Clear, actionable strategy.", author: "Mike R., Founder of DataSystems" }
                ].map((t, i) => (
                  <Card key={i} className="bg-muted/30 border-none">
                    <CardContent className="pt-6">
                      <p className="italic text-muted-foreground mb-4">"{t.text}"</p>
                      <p className="font-semibold text-sm">{t.author}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="border-primary shadow-lg overflow-hidden">
                <div className="bg-primary px-6 py-4 text-primary-foreground">
                  <h3 className="font-bold text-lg">Book a Session</h3>
                  <p className="text-primary-foreground/80 text-sm">Select a service to get started</p>
                </div>
                <CardContent className="p-0">
                  {[
                    { name: "Discovery Call", duration: "15 min", price: "Free", active: true },
                    { name: "Strategy Consultation", duration: "60 min", price: "$150", active: true },
                    { name: "Initial Assessment", duration: "30 min", price: "$75", active: false },
                  ].map((service, i) => (
                    <div key={i} className="p-4 border-b last:border-0 hover:bg-muted/50 transition-colors group">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{service.name}</h4>
                        <span className="font-bold text-primary">{service.price}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-xs text-muted-foreground gap-3">
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {service.duration}</span>
                          <span className="flex items-center gap-1"><Globe className="h-3 w-3" /> Video</span>
                        </div>
                        <Link href="/book/johndoe">
                          <Button size="sm" variant={i === 0 ? "outline" : "default"} className="opacity-0 group-hover:opacity-100 transition-opacity">
                            Book
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </CardContent>
                <CardFooter className="bg-muted/20 p-4 text-xs text-muted-foreground flex justify-center gap-2">
                  <CheckCircle className="h-3 w-3" /> 100% Satisfaction Guarantee
                </CardFooter>
              </Card>

              <div className="bg-muted rounded-lg p-4">
                <h4 className="font-bold text-sm mb-2">Availability</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <div className="flex justify-between"><span>Mon - Fri</span> <span>9:00 AM - 5:00 PM</span></div>
                  <div className="flex justify-between"><span>Weekends</span> <span>Closed</span></div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
