import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TimeSlot {
  startTime: number;
  endTime: number;
}

interface BookingCalendarProps {
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
  availableSlots?: TimeSlot[];
  bookedSlots?: TimeSlot[];
  selectedSlot?: TimeSlot | null;
  onSlotSelect?: (slot: TimeSlot) => void;
}

const HOURS = Array.from({ length: 14 }, (_, i) => i + 8);

export function BookingCalendar({
  selectedDate,
  onDateSelect,
  availableSlots = [],
  bookedSlots = [],
  selectedSlot,
  onSlotSelect,
}: BookingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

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

  const getSlotForHour = (date: Date, hour: number): "available" | "booked" | "selected" | null => {
    const slotStart = new Date(date);
    slotStart.setHours(hour, 0, 0, 0);
    const slotEnd = new Date(slotStart);
    slotEnd.setMinutes(30);

    if (
      selectedSlot &&
      selectedSlot.startTime <= slotStart.getTime() &&
      selectedSlot.endTime >= slotEnd.getTime()
    ) {
      return "selected";
    }

    for (const slot of bookedSlots) {
      if (slot.startTime < slotEnd.getTime() && slot.endTime > slotStart.getTime()) {
        return "booked";
      }
    }

    for (const slot of availableSlots) {
      if (slot.startTime <= slotStart.getTime() && slot.endTime >= slotEnd.getTime()) {
        return "available";
      }
    }

    return null;
  };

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

        {daysInMonth.map((date, i) => (
          <button
            key={i}
            onClick={() => onDateSelect(date)}
            className={`
              min-h-[80px] bg-background p-2 text-left text-sm transition-colors
              hover:bg-muted/50
              ${!isCurrentMonth(date) ? "text-muted-foreground opacity-50" : ""}
              ${isSelected(date) ? "bg-primary/10 ring-2 ring-primary" : ""}
              ${isToday(date) ? "font-bold text-primary" : ""}
            `}
          >
            <div className="font-medium">{date.getDate()}</div>
            {isSelected(date) && (
              <div className="mt-1 space-y-1">
                {HOURS.slice(0, 4).map((hour) => {
                  const status = getSlotForHour(date, hour);
                  if (!status) return null;
                  return (
                    <div
                      key={hour}
                      className={`
                        h-1.5 rounded-full
                        ${status === "available" ? "bg-green-500" : ""}
                        ${status === "booked" ? "bg-red-500" : ""}
                        ${status === "selected" ? "bg-primary" : ""}
                      `}
                    />
                  );
                })}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
