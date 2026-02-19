import { Button } from "@/components/ui/button";

interface TimeSlot {
  startTime: number;
  endTime: number;
}

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedSlot?: TimeSlot | null;
  onSlotSelect: (slot: TimeSlot) => void;
  duration?: number;
  isLoading?: boolean;
}

export function TimeSlotPicker({
  slots,
  selectedSlot,
  onSlotSelect,
  duration = 30,
  isLoading = false,
}: TimeSlotPickerProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        <p>No available slots for this date</p>
        <p className="text-sm">Select another date or check your availability settings</p>
      </div>
    );
  }

  const formatSlotTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, "0")} ${ampm}`;
  };

  const isSelected = (slot: TimeSlot) => {
    if (!selectedSlot) return false;
    return slot.startTime === selectedSlot.startTime;
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {slots.map((slot) => (
          <Button
            key={slot.startTime}
            variant={isSelected(slot) ? "default" : "outline"}
            size="sm"
            onClick={() => onSlotSelect(slot)}
            className="flex flex-col items-center justify-center py-3"
          >
            <span className="text-sm font-medium">{formatSlotTime(slot.startTime)}</span>
            <span className="text-xs opacity-70">{duration} min</span>
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{slots.length} available time slots</p>
    </div>
  );
}
