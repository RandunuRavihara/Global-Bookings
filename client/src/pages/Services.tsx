import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, Settings, Clock, DollarSign, Trash2 } from "lucide-react";
import { Link } from "wouter";

export function ServicesPage() {
  return (
    <div className="min-h-screen bg-muted/20">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar (Reused for consistency) */}
        <aside className="hidden lg:flex flex-col w-64 border-r bg-sidebar">
          <div className="h-16 flex items-center px-6 border-b">
            <Link href="/" className="font-heading font-bold text-lg cursor-pointer">BookGlobal</Link>
          </div>
          <div className="flex-1 p-4 space-y-1">
            <Link href="/dashboard">
              <Button variant="ghost" className="w-full justify-start">Overview</Button>
            </Link>
            <Button variant="ghost" className="w-full justify-start">Bookings</Button>
            <Button variant="ghost" className="w-full justify-start">Calendar</Button>
            <Button variant="ghost" className="w-full justify-start">Customers</Button>
            <Button variant="secondary" className="w-full justify-start">Services</Button>
            <Button variant="ghost" className="w-full justify-start">Settings</Button>
          </div>
          <div className="p-4 border-t">
            <div className="flex items-center gap-3 px-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div className="text-sm">
                <p className="font-medium">John Doe</p>
                <p className="text-xs text-muted-foreground">Pro Plan</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <header className="h-16 border-b bg-background flex items-center justify-between px-6 sticky top-0 z-10">
            <h1 className="font-heading font-semibold text-lg">Services & Availability</h1>
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="outline" size="sm">Back to Dashboard</Button>
              </Link>
            </div>
          </header>

          <div className="p-6 max-w-5xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">My Services</h2>
                <p className="text-muted-foreground">Manage the services clients can book.</p>
              </div>
              <Button>
                <Plus className="h-4 w-4 mr-2" /> Add Service
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {[
                { name: "Strategy Consultation", duration: "60 min", price: "150.00", active: true },
                { name: "Initial Assessment", duration: "30 min", price: "75.00", active: true },
                { name: "Project Review", duration: "45 min", price: "100.00", active: false },
              ].map((service, i) => (
                <Card key={i}>
                  <CardHeader className="flex flex-row items-start justify-between space-y-0">
                    <div>
                      <CardTitle className="text-lg">{service.name}</CardTitle>
                      <CardDescription className="flex items-center gap-4 mt-2">
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {service.duration}</span>
                        <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> {service.price}</span>
                      </CardDescription>
                    </div>
                    <Switch checked={service.active} />
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Video call via Google Meet. Includes recording and notes.
                    </p>
                  </CardContent>
                  <CardFooter className="flex justify-between border-t pt-4">
                    <Button variant="outline" size="sm"><Settings className="h-4 w-4 mr-2" /> Edit</Button>
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>

            <div className="pt-8 border-t">
               <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Availability</h2>
                  <p className="text-muted-foreground">Set when you are available for bookings.</p>
                </div>
              </div>
              
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => (
                      <div key={day} className="flex items-center justify-between py-2 border-b last:border-0">
                        <div className="flex items-center gap-4 w-32">
                          <Switch defaultChecked />
                          <Label>{day}</Label>
                        </div>
                        <div className="flex items-center gap-4 flex-1">
                          <div className="flex items-center gap-2">
                            <Input type="time" defaultValue="09:00" className="w-32" />
                            <span className="text-muted-foreground">-</span>
                            <Input type="time" defaultValue="17:00" className="w-32" />
                          </div>
                          <Button variant="ghost" size="icon"><Plus className="h-4 w-4" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
