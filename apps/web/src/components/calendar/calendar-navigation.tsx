import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CalendarNavigationProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onTodayClick?: () => void;
}

export function CalendarNavigation({
  currentDate,
  onDateChange,
  onTodayClick,
}: CalendarNavigationProps) {
  const goToPrevious = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    onDateChange(newDate);
  };

  const goToNext = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    onDateChange(newDate);
  };

  const handleTodayClick = () => {
    if (onTodayClick) {
      onTodayClick();
    } else {
      onDateChange(new Date());
    }
  };

  const isCurrentMonth = () => {
    const today = new Date();
    return (
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <h2 className="text-xl font-semibold">
          {currentDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h2>
      </div>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" onClick={goToPrevious} aria-label="Previous month">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        {!isCurrentMonth() && (
          <Button variant="outline" size="sm" onClick={handleTodayClick}>
            <CalendarIcon className="mr-2 h-4 w-4" />
            Today
          </Button>
        )}
        <Button variant="outline" size="icon" onClick={goToNext} aria-label="Next month">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
