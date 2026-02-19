import { useState } from "react";
import { useAction } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface ConnectCalendarButtonProps {
  userId: string;
  onSuccess?: () => void;
}

export function ConnectCalendarButton({ userId, onSuccess }: ConnectCalendarButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const initiateOAuth = useAction(api.calendars.initiateGoogleOAuth);

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      const authUrl = await initiateOAuth({ userId: userId as any });
      window.location.href = authUrl;
    } catch (error) {
      console.error("Failed to initiate OAuth:", error);
      setIsLoading(false);
    }
  };

  return (
    <Button onClick={handleConnect} disabled={isLoading}>
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Connect Google Calendar
    </Button>
  );
}
