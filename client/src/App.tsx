import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { LandingPage } from "@/pages/Landing";
import { Dashboard } from "@/pages/Dashboard";
import { BookingPage } from "@/pages/Booking";
import { ServicesPage } from "@/pages/Services";
import { ProfileBuilder } from "@/pages/ProfileBuilder";
import { PublicProfile } from "@/pages/PublicProfile";
import { Navigation } from "@/components/Navigation";

function Router() {
  return (
    <Switch>
      <Route path="/">
        <Navigation />
        <LandingPage />
      </Route>
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/services" component={ServicesPage} />
      <Route path="/profile-builder" component={ProfileBuilder} />
      <Route path="/p/:username" component={PublicProfile} />
      <Route path="/book/:user" component={BookingPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
