import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Exception {
  _id: string;
  date: number;
  startTime?: number;
  endTime?: number;
  isAvailable: boolean;
  reason?: string;
  createdAt: number;
}

interface ExceptionListProps {
  exceptions: Exception[];
  onDelete?: (exceptionId: string) => void;
  isDeleting?: boolean;
}

export function ExceptionList({ exceptions, onDelete, isDeleting = false }: ExceptionListProps) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (minutes?: number) => {
    if (!minutes) return "All day";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
  };

  if (exceptions.length === 0) {
    return (
      <div className="py-6 text-center text-muted-foreground">
        <p>No exceptions scheduled</p>
        <p className="text-sm">Add date-specific availability changes</p>
      </div>
    );
  }

  const upcomingExceptions = exceptions
    .filter((e) => e.date >= Date.now())
    .sort((a, b) => a.date - b.date);

  return (
    <div className="space-y-2">
      {upcomingExceptions.map((exception) => (
        <Card key={exception._id}>
          <CardContent className="flex items-center justify-between p-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{formatDate(exception.date)}</span>
                <span
                  className={`rounded px-2 py-0.5 text-xs ${
                    exception.isAvailable
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {exception.isAvailable ? "Available" : "Unavailable"}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatTime(exception.startTime)} - {formatTime(exception.endTime)}
                {exception.reason && ` • ${exception.reason}`}
              </p>
            </div>
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(exception._id)}
                disabled={isDeleting}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
