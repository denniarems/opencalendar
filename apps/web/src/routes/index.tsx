import { api } from "@opencalendar/backend/convex/_generated/api";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { CalendarDays, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

function HomeComponent() {
  const healthCheck = useQuery(api.healthCheck.get);
  console.log("VITE_CONVEX_URL:", import.meta.env.VITE_CONVEX_URL);
  console.log("VITE_CONVEX_SITE_URL:", import.meta.env.VITE_CONVEX_SITE_URL);

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 opacity-50 blur-[100px]" />

      <div className="container px-4 md:px-6 flex flex-col items-center text-center space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
        
        {/* API Status Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-background/50 px-3 py-1 text-sm text-muted-foreground backdrop-blur-md transition-colors hover:bg-background/80">
          <span className="relative flex h-2 w-2">
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                healthCheck === "OK" ? "bg-green-400" : healthCheck === undefined ? "bg-orange-400" : "bg-red-400"
              }`}
            />
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                healthCheck === "OK" ? "bg-green-500" : healthCheck === undefined ? "bg-orange-500" : "bg-red-500"
              }`}
            />
          </span>
          {healthCheck === undefined ? "Connecting to services..." : healthCheck === "OK" ? "Systems operational" : "System degraded"}
        </div>

        {/* Hero Content */}
        <div className="space-y-6 max-w-3xl">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl bg-clip-text text-transparent bg-gradient-to-br from-foreground to-foreground/70">
            Scheduling made <br className="hidden sm:inline" /> effortlessly minimal.
          </h1>
          <p className="mx-auto max-w-[600px] text-lg text-muted-foreground sm:text-xl leading-relaxed">
            OpenCalendar represents the pinnacle of premium utility. A seamless, frictionless experience for managing your most valuable asset: time.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link to="/auth" search={{ mode: "signUp" }} className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto rounded-full px-8 h-12 text-base font-medium shadow-lg shadow-primary/20 transition-all hover:scale-105">
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link to="/auth" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full sm:w-auto rounded-full px-8 h-12 text-base font-medium border-border/50 bg-background/50 backdrop-blur-md hover:bg-secondary/50">
              Sign In
            </Button>
          </Link>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-16 w-full max-w-4xl border-t border-border/40">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
              <CalendarDays className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg tracking-tight">Elegant Booking</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Frictionless scheduling interfaces that respect your clients' time and your brand's aesthetic.
            </p>
          </div>
          
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg tracking-tight">Lightning Fast</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Powered by an edge-ready, real-time backend ensuring split-second interactions.
            </p>
          </div>

          <div className="flex flex-col items-center text-center space-y-3">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-lg tracking-tight">Enterprise Secure</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your data remains private. Built on a foundation of modern security practices.
            </p>
          </div>
        </div>
        
      </div>
    </div>
  );
}
