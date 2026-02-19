import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface QuotaExceededProps {
  type: "calendarApi" | "sync";
  resetTime?: Date;
}

export function QuotaExceeded({ type, resetTime }: QuotaExceededProps) {
  const isCalendar = type === "calendarApi";
  const title = isCalendar ? "Calendar API Quota Exceeded" : "Sync Quota Exceeded";

  const description = isCalendar
    ? "You've reached your daily limit for Google Calendar API calls. Sync will resume tomorrow."
    : "You've reached your daily limit for sync operations. Sync will resume tomorrow.";

  const formatResetTime = () => {
    if (!resetTime) return "midnight UTC";
    return resetTime.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    });
  };

  return (
    <Card className="border-yellow-500 bg-yellow-50">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-yellow-800">
          <AlertTriangle className="h-5 w-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-yellow-700">{description}</p>
        <p className="mt-2 text-xs text-yellow-600">Resets at: {formatResetTime()}</p>
      </CardContent>
    </Card>
  );
}

interface QuotaStatusProps {
  calendarApiCalls: number;
  calendarApiCallsLimit: number;
  syncOperations: number;
  syncOperationsLimit: number;
}

export function QuotaStatusDisplay({
  calendarApiCalls,
  calendarApiCallsLimit,
  syncOperations,
  syncOperationsLimit,
}: QuotaStatusProps) {
  const calendarPercentage = (calendarApiCalls / calendarApiCallsLimit) * 100;
  const syncPercentage = (syncOperations / syncOperationsLimit) * 100;

  const isCalendarWarning = calendarPercentage > 80;
  const isSyncWarning = syncPercentage > 80;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">API Usage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span>Calendar API Calls</span>
            <span>
              {calendarApiCalls.toLocaleString()} / {calendarApiCallsLimit.toLocaleString()}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full transition-all ${
                isCalendarWarning ? "bg-yellow-500" : "bg-green-500"
              }`}
              style={{ width: `${Math.min(100, calendarPercentage)}%` }}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span>Sync Operations</span>
            <span>
              {syncOperations.toLocaleString()} / {syncOperationsLimit.toLocaleString()}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full transition-all ${
                isSyncWarning ? "bg-yellow-500" : "bg-green-500"
              }`}
              style={{ width: `${Math.min(100, syncPercentage)}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
