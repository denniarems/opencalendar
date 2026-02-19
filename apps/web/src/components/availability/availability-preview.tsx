import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock } from "lucide-react";

interface DaySchedule {
  dayOfWeek: number;
  startTime: number;
  endTime: number;
  isActive: boolean;
}

interface AvailabilityPreviewProps {
  schedule: DaySchedule[];
  defaultDuration?: number;
  bufferTime?: number;
  minimumNotice?: number;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function AvailabilityPreview({
  schedule,
  defaultDuration = 30,
  bufferTime = 0,
  minimumNotice = 0,
}: AvailabilityPreviewProps) {
  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${mins.toString().padStart(2, "0")} ${ampm}`;
  };

  const activeDays = schedule.filter((d) => d.isActive);
  const activeDaysCount = activeDays.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Clock className="h-5 w-5" />
          How bookers see your availability
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeDaysCount === 0 ? (
          <p className="text-muted-foreground">No availability set</p>
        ) : (
          <>
            <div className="space-y-2">
              {schedule
                .filter((d) => d.isActive)
                .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
                .map((day) => (
                  <div
                    key={day.dayOfWeek}
                    className="flex items-center justify-between rounded-md bg-muted p-2"
                  >
                    <span className="font-medium">{DAY_NAMES[day.dayOfWeek]}</span>
                    <span className="text-sm text-muted-foreground">
                      {formatTime(day.startTime)} - {formatTime(day.endTime)}
                    </span>
                  </div>
                ))}
            </div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>
                <strong>Booking duration:</strong> {defaultDuration} minutes
              </p>
              {bufferTime > 0 && (
                <p>
                  <strong>Buffer time:</strong> {bufferTime} minutes between bookings
                </p>
              )}
              {minimumNotice > 0 && (
                <p>
                  <strong>Minimum notice:</strong> {minimumNotice} minutes in advance
                </p>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
