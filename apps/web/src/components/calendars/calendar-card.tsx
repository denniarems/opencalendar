import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface CalendarCardProps {
  calendar: {
    _id: string;
    provider: string;
    externalCalendarId: string;
    syncStatus: "active" | "inactive" | "error" | "syncing";
    lastSyncedAt?: number;
    createdAt: number;
  };
  onDisconnect?: (calendarId: string) => void;
  isDisconnecting?: boolean;
}

const STATUS_COLORS = {
  active: "bg-green-500",
  inactive: "bg-gray-400",
  error: "bg-red-500",
  syncing: "bg-blue-500",
};

const STATUS_LABELS = {
  active: "Connected",
  inactive: "Disconnected",
  error: "Error",
  syncing: "Syncing...",
};

export function CalendarCard({
  calendar,
  onDisconnect,
  isDisconnecting = false,
}: CalendarCardProps) {
  const formatDate = (timestamp?: number) => {
    if (!timestamp) return "Never";
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <Calendar className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-medium capitalize">{calendar.provider}</h3>
              <span className={cn("h-2 w-2 rounded-full", STATUS_COLORS[calendar.syncStatus])} />
            </div>
            <p className="text-sm text-muted-foreground">
              Last synced: {formatDate(calendar.lastSyncedAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {STATUS_LABELS[calendar.syncStatus]}
          </span>
          {onDisconnect && calendar.syncStatus !== "syncing" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDisconnect(calendar._id)}
              disabled={isDisconnecting}
            >
              {isDisconnecting ? "Disconnecting..." : "Disconnect"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
