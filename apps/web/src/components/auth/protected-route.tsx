import { useNavigate } from "@tanstack/react-router";
import { Authenticated, AuthLoading, useQuery } from "convex/react";

import { api } from "@opencalendar/backend/convex/_generated/api";

import Loader from "@/components/loader";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const navigate = useNavigate();
  const user = useQuery(api.auth.getCurrentUser);

  if (user === undefined) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (user === null) {
    navigate({ to: "/dashboard" });
    return null;
  }

  return <Authenticated>{children}</Authenticated>;
}
