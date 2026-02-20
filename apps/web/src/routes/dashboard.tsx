import { api } from "@opencalendar/backend/convex/_generated/api";
import { createFileRoute } from "@tanstack/react-router";
import { Authenticated, AuthLoading, Unauthenticated, useQuery } from "convex/react";
import { useState } from "react";

import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
});

function RouteComponent() {
  const [showSignIn, setShowSignIn] = useState(false);
  const privateData = useQuery(api.privateData.get);

  return (
    <>
      <Authenticated>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-2">Welcome to your OpenCalendar overview.</p>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
             <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm transition-all hover:shadow-md">
               <CardHeader className="pb-3">
                 <CardTitle className="text-lg">Private Data</CardTitle>
                 <CardDescription>Server response</CardDescription>
               </CardHeader>
               <CardContent>
                 {privateData ? (
                   <div className="rounded-md bg-secondary/50 p-3 font-mono text-sm border border-border/40 text-secondary-foreground">
                     {privateData.message}
                   </div>
                 ) : (
                   <div className="flex items-center gap-2 text-sm text-muted-foreground">
                     <span className="flex h-2 w-2 rounded-full bg-primary/40 animate-pulse" />
                     Loading data...
                   </div>
                 )}
               </CardContent>
             </Card>
          </div>
        </div>
      </Authenticated>
      <Unauthenticated>
        {showSignIn ? (
          <SignInForm onSwitchToSignUp={() => setShowSignIn(false)} />
        ) : (
          <SignUpForm onSwitchToSignIn={() => setShowSignIn(true)} />
        )}
      </Unauthenticated>
      <AuthLoading>
        <div>Loading...</div>
      </AuthLoading>
    </>
  );
}
