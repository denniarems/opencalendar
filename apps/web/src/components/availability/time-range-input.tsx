import { useState } from "react";
import { cn } from "@/lib/utils";

interface TimeRangeInputProps {
  startTime: number;
  endTime: number;
  onChange: (startTime: number, endTime: number) => void;
  disabled?: boolean;
}

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hours = Math.floor(i / 2);
  const minutes = i % 2 === 0 ? "00" : "30";
  return {
    value: i * 30,
    label: `${hours.toString().padStart(2, "0")}:${minutes}`,
  };
});

export function TimeRangeInput({
  startTime,
  endTime,
  onChange,
  disabled = false,
}: TimeRangeInputProps) {
  const [isActive, setIsActive] = useState(startTime !== -1 && endTime !== -1);

  const handleToggle = (checked: boolean) => {
    setIsActive(checked);
    if (checked) {
      onChange(540, 1020);
    } else {
      onChange(-1, -1);
    }
  };

  const handleStartChange = (value: string) => {
    const newStart = parseInt(value, 10);
    onChange(newStart, Math.max(newStart + 30, endTime));
  };

  const handleEndChange = (value: string) => {
    const newEnd = parseInt(value, 10);
    onChange(Math.min(newEnd - 30, startTime), newEnd);
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={isActive}
        onChange={(e) => handleToggle(e.target.checked)}
        disabled={disabled}
        className="h-4 w-4 rounded border-gray-300"
      />
      <select
        value={startTime}
        onChange={(e) => handleStartChange(e.target.value)}
        disabled={disabled || !isActive}
        className={cn("rounded-md border px-2 py-1 text-sm", "disabled:opacity-50")}
      >
        {TIME_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <span className="text-sm text-muted-foreground">to</span>
      <select
        value={endTime}
        onChange={(e) => handleEndChange(e.target.value)}
        disabled={disabled || !isActive}
        className={cn("rounded-md border px-2 py-1 text-sm", "disabled:opacity-50")}
      >
        {TIME_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function formatMinutesToTime(minutes: number): string {
  if (minutes < 0) return "Unavailable";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
}
