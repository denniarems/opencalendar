import { CalendarCard } from "./calendar-card";

interface CalendarListProps {
  calendars: Array<{
    _id: string;
    provider: string;
    externalCalendarId: string;
    syncStatus: "active" | "inactive" | "error" | "syncing";
    lastSyncedAt?: number;
    createdAt: number;
  }>;
  onDisconnect?: (calendarId: string) => void;
  isDisconnecting?: boolean;
  isLoading?: boolean;
}

export function CalendarList({
  calendars,
  onDisconnect,
  isDisconnecting = false,
  isLoading = false,
}: CalendarListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (calendars.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        <p>No calendars connected</p>
        <p className="text-sm">Connect a calendar to sync your availability</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {calendars.map((calendar) => (
        <CalendarCard
          key={calendar._id}
          calendar={calendar}
          onDisconnect={onDisconnect}
          isDisconnecting={isDisconnecting}
        />
      ))}
    </div>
  );
}
