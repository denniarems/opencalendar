import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, RefreshCw } from "lucide-react";

interface GoogleCalendar {
  id: string;
  summary: string;
  primary?: boolean;
  backgroundColor?: string;
}

interface CalendarSelectionProps {
  userId: string;
  onSelectionChange?: (selectedIds: string[]) => void;
}

export function CalendarSelection({ userId, onSelectionChange }: CalendarSelectionProps) {
  const [googleCalendars, setGoogleCalendars] = useState<GoogleCalendar[]>([]);
  const [selectedCalendars, setSelectedCalendars] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const connectedCalendars = useQuery(api.calendars.getConnectedCalendars, {
    userId: userId as any,
  });

  useEffect(() => {
    if (connectedCalendars && connectedCalendars.length > 0) {
      const synced = connectedCalendars.map((c: any) => c.externalCalendarId);
      setSelectedCalendars(new Set(synced));
    }
  }, [connectedCalendars]);

  const handleToggle = (calendarId: string) => {
    const newSelected = new Set(selectedCalendars);
    if (newSelected.has(calendarId)) {
      newSelected.delete(calendarId);
    } else {
      newSelected.add(calendarId);
    }
    setSelectedCalendars(newSelected);
    onSelectionChange?.(Array.from(newSelected));
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Fetching calendars...</span>
      </div>
    );
  }

  if (!connectedCalendars || connectedCalendars.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        <p>No Google calendars found</p>
        <p className="text-sm">Connect your Google account to see calendars</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Select Calendars to Sync</h3>
        <p className="text-sm text-muted-foreground">{selectedCalendars.size} selected</p>
      </div>
      <div className="space-y-2">
        {connectedCalendars.map((calendar: any) => (
          <Card key={calendar._id}>
            <CardContent className="flex items-center gap-3 p-3">
              <Checkbox
                id={calendar.externalCalendarId}
                checked={selectedCalendars.has(calendar.externalCalendarId)}
                onCheckedChange={() => handleToggle(calendar.externalCalendarId)}
              />
              <div className="flex-1">
                <label htmlFor={calendar.externalCalendarId} className="cursor-pointer font-medium">
                  {calendar.provider}
                </label>
                <p className="text-sm text-muted-foreground">{calendar.syncStatus}</p>
              </div>
              <span
                className={`h-3 w-3 rounded-full ${
                  calendar.syncStatus === "active"
                    ? "bg-green-500"
                    : calendar.syncStatus === "error"
                      ? "bg-red-500"
                      : "bg-gray-400"
                }`}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
