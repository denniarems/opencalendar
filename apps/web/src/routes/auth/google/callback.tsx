import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAction } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth/google/callback")({
  component: GoogleOAuthCallback,
});

function GoogleOAuthCallback() {
  const navigate = useNavigate({ from: "/auth/google/callback" });
  const [error, setError] = useState<string | null>(null);

  const handleOAuthCallback = useAction(api.calendars.handleGoogleOAuthCallback);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    const errorParam = params.get("error");

    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      return;
    }

    if (!code || !state) {
      setError("Missing required parameters");
      return;
    }

    handleOAuthCallback({ userId: state as any, code })
      .then((result) => {
        if (result.success) {
          navigate({ to: "/calendars" });
        } else {
          setError(result.error || "Failed to connect calendar");
        }
      })
      .catch((err) => {
        setError(err.message || "An error occurred");
      });
  }, [handleOAuthCallback, navigate]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-red-600">Connection Failed</h1>
          <p className="mb-4 text-gray-600">{error}</p>
          <button
            onClick={() => navigate({ to: "/calendars" })}
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
          >
            Back to Calendars
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <Loader2 className="mb-4 h-8 w-8 animate-spin mx-auto" />
        <p className="text-gray-600">Connecting your calendar...</p>
      </div>
    </div>
  );
}
