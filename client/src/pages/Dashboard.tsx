import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Users, Clock, ArrowUpRight, Plus, MoreHorizontal, UserCircle } from "lucide-react";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "wouter";

export function Dashboard() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const stats = [
    { label: "Total Revenue", value: "$12,450", change: "+12%", icon: DollarSign, trend: "up" },
    { label: "Bookings", value: "342", change: "+8%", icon: Calendar, trend: "up" },
    { label: "Active Clients", value: "1,203", change: "+24%", icon: Users, trend: "up" },
    { label: "Avg. Session", value: "45m", change: "0%", icon: Clock, trend: "neutral" },
  ];

  const bookings = [
    { id: 1, client: "Sarah Miller", service: "Consultation Call", time: "10:00 AM", status: "confirmed", amount: "$150" },
    { id: 2, client: "James Wilson", service: "Strategy Session", time: "11:30 AM", status: "pending", amount: "$300" },
    { id: 3, client: "Emma Davis", service: "Follow-up", time: "2:00 PM", status: "confirmed", amount: "$100" },
    { id: 4, client: "Michael Brown", service: "Initial Assessment", time: "4:15 PM", status: "cancelled", amount: "$0" },
  ];

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 border-r bg-sidebar">
          <div className="h-16 flex items-center px-6 border-b">
            <Link href="/" className="font-heading font-bold text-lg cursor-pointer">BookGlobal</Link>
          </div>
          <div className="flex-1 p-4 space-y-1">
            <Button variant="secondary" className="w-full justify-start">Overview</Button>
            <Button variant="ghost" className="w-full justify-start">Bookings</Button>
            <Button variant="ghost" className="w-full justify-start">Calendar</Button>
            <Button variant="ghost" className="w-full justify-start">Customers</Button>
            <Link href="/services">
              <Button variant="ghost" className="w-full justify-start">Services</Button>
            </Link>
            <Link href="/profile-builder">
              <Button variant="ghost" className="w-full justify-start gap-2">
                <UserCircle className="h-4 w-4" /> Page Builder
              </Button>
            </Link>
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
            <h1 className="font-heading font-semibold text-lg">Dashboard</h1>
            <div className="flex items-center gap-4">
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" /> New Booking
              </Button>
            </div>
          </header>

          <div className="p-6 space-y-8">
            {/* Promo for Profile Builder */}
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-primary">Your Booking Page is Live</h3>
                <p className="text-sm text-muted-foreground">Customize your "Resume Ad" page to attract more high-value clients.</p>
              </div>
              <div className="flex gap-3">
                <Link href="/p/johndoe">
                   <Button variant="outline">View Page</Button>
                </Link>
                <Link href="/profile-builder">
                   <Button>Edit Page</Button>
                </Link>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, i) => (
                <Card key={i}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {stat.label}
                    </CardTitle>
                    <stat.icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      <span className={stat.trend === "up" ? "text-green-500" : "text-muted-foreground"}>
                        {stat.change}
                      </span> from last month
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Recent Bookings */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Recent Bookings</CardTitle>
                  <CardDescription>You have 3 upcoming bookings today.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-4 bg-muted/40 rounded-lg hover:bg-muted/60 transition-colors">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback>{booking.client.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{booking.client}</p>
                            <p className="text-sm text-muted-foreground">{booking.service} • {booking.time}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'pending' ? 'secondary' : 'destructive'}>
                            {booking.status}
                          </Badge>
                          <span className="text-sm font-medium w-16 text-right">{booking.amount}</span>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>View details</DropdownMenuItem>
                              <DropdownMenuItem>Edit booking</DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">Cancel</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Calendar */}
              <Card>
                <CardHeader>
                  <CardTitle>Calendar</CardTitle>
                </CardHeader>
                <CardContent>
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border shadow-sm mx-auto"
                  />
                  <div className="mt-4 space-y-2">
                    <h4 className="text-sm font-medium">Schedule for {date?.toLocaleDateString()}</h4>
                    <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                      <div className="flex justify-between">
                        <span>10:00 AM</span>
                        <span>Sarah Miller</span>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                      <div className="flex justify-between">
                        <span>2:00 PM</span>
                        <span>Emma Davis</span>
                      </div>
                    </div>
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
