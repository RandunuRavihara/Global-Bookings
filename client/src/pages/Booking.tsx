import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Clock, Globe, ArrowLeft, CheckCircle } from "lucide-react";
import { Link } from "wouter";

export function BookingPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const { toast } = useToast();

  const timeSlots = [
    "09:00 AM", "10:00 AM", "11:00 AM", 
    "01:00 PM", "02:00 PM", "03:30 PM", "04:30 PM"
  ];

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(3);
    toast({
      title: "Booking Confirmed!",
      description: "You will receive a confirmation email shortly.",
    });
  };

  return (
    <div className="min-h-screen bg-muted/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-5xl shadow-xl overflow-hidden border-0">
        <div className="grid md:grid-cols-3 min-h-[600px]">
          {/* Sidebar Info */}
          <div className="bg-muted/50 p-8 border-r flex flex-col">
            {step > 1 && (
              <Button variant="ghost" size="sm" className="self-start mb-6 -ml-2" onClick={() => setStep(step - 1)}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Back
              </Button>
            )}
            
            <div className="mb-8">
              <Avatar className="h-16 w-16 mb-4">
                <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">JD</AvatarFallback>
              </Avatar>
              <h2 className="text-muted-foreground font-medium text-sm mb-1">John Doe</h2>
              <h1 className="text-2xl font-bold mb-4">Strategy Consultation</h1>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>60 min</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <span>Google Meet</span>
                </div>
                <div className="flex items-center gap-2 font-medium text-foreground text-lg">
                  $150.00
                </div>
              </div>
            </div>
            
            <div className="mt-auto">
              <p className="text-xs text-muted-foreground">Powered by <span className="font-bold text-foreground">BookGlobal</span></p>
            </div>
          </div>

          {/* Main Interaction Area */}
          <div className="md:col-span-2 p-8 bg-card">
            {step === 1 && (
              <div className="h-full flex flex-col">
                <h3 className="text-lg font-bold mb-6">Select a Date & Time</h3>
                <div className="flex flex-col md:flex-row gap-8 flex-1">
                  <div className="border rounded-md p-4 h-fit">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      className="mx-auto"
                      disabled={(date) => date < new Date()}
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium mb-4 text-sm">{date?.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h4>
                    <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                      {timeSlots.map((slot) => (
                        <Button
                          key={slot}
                          variant={time === slot ? "default" : "outline"}
                          className={`w-full justify-center ${time === slot ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                          onClick={() => setTime(slot)}
                        >
                          {slot}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-8 flex justify-end">
                  <Button disabled={!date || !time} onClick={() => setStep(2)} size="lg">
                    Next Details
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="h-full flex flex-col animate-in slide-in-from-right-4 fade-in duration-300">
                <h3 className="text-lg font-bold mb-6">Enter Details</h3>
                <form onSubmit={handleBooking} className="space-y-4 max-w-md">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" placeholder="John Smith" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" placeholder="john@example.com" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Additional Notes</Label>
                    <Input id="notes" placeholder="Anything specific you want to discuss?" />
                  </div>
                  <div className="pt-4 space-y-4">
                    <div className="p-4 bg-muted/30 rounded-lg border text-sm space-y-2">
                      <div className="flex justify-between font-medium">
                        <span>Strategy Consultation</span>
                        <span>$150.00</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>{date?.toLocaleDateString()} at {time}</span>
                      </div>
                    </div>
                    <Button type="submit" size="lg" className="w-full">
                      Confirm & Pay $150.00
                    </Button>
                    <div className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1">
                      <CheckCircle className="h-3 w-3" /> Secure payment via Stripe
                    </div>
                  </div>
                </form>
              </div>
            )}

            {step === 3 && (
              <div className="h-full flex flex-col items-center justify-center text-center animate-in zoom-in-95 fade-in duration-300">
                <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Booking Confirmed!</h3>
                <p className="text-muted-foreground max-w-md mb-8">
                  A calendar invitation has been sent to your email address. We look forward to seeing you then.
                </p>
                <div className="flex gap-4">
                  <Button variant="outline" onClick={() => window.location.reload()}>Book Another</Button>
                  <Link href="/">
                    <Button>Return to Home</Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
