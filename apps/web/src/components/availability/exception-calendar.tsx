import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ExceptionCalendarProps {
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
  exceptions?: Array<{
    date: number;
    isAvailable: boolean;
  }>;
}

export function ExceptionCalendar({
  selectedDate,
  onDateSelect,
  exceptions = [],
}: ExceptionCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const exceptionDates = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const ex of exceptions) {
      const date = new Date(ex.date);
      const key = date.toISOString().split("T")[0];
      map.set(key, ex.isAvailable);
    }
    return map;
  }, [exceptions]);

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: Date[] = [];

    const startPadding = firstDay.getDay();
    for (let i = startPadding - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      days.push(d);
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    const endPadding = 42 - days.length;
    for (let i = 1; i <= endPadding; i++) {
      days.push(new Date(year, month + 1, i));
    }

    return days;
  }, [currentMonth]);

  const navigateMonth = (direction: number) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentMonth(newDate);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return selectedDate?.toDateString() === date.toDateString();
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentMonth.getMonth();
  };

  const getExceptionStatus = (date: Date): "available" | "unavailable" | null => {
    const key = date.toISOString().split("T")[0];
    const status = exceptionDates.get(key);
    if (status === true) return "available";
    if (status === false) return "unavailable";
    return null;
  };

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="rounded-lg border">
      <div className="flex items-center justify-between border-b p-4">
        <h3 className="font-semibold">
          {currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </h3>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" onClick={() => navigateMonth(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentMonth(new Date())}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={() => navigateMonth(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px bg-border">
        {weekDays.map((day) => (
          <div key={day} className="bg-muted p-2 text-center text-sm font-medium">
            {day}
          </div>
        ))}

        {daysInMonth.map((date, i) => {
          const exceptionStatus = getExceptionStatus(date);
          return (
            <button
              key={i}
              onClick={() => onDateSelect(date)}
              className={`
                min-h-[40px] bg-background p-1 text-center text-sm transition-colors hover:bg-muted/50
                ${!isCurrentMonth(date) ? "text-muted-foreground opacity-50" : ""}
                ${isSelected(date) ? "ring-2 ring-primary" : ""}
                ${isToday(date) ? "font-bold text-primary" : ""}
              `}
            >
              <div>{date.getDate()}</div>
              {exceptionStatus && (
                <div
                  className={`
                    mx-auto h-2 w-2 rounded-full
                    ${exceptionStatus === "available" ? "bg-green-500" : "bg-red-500"}
                  `}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
