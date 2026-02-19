import { TimeRangeInput } from "./time-range-input";

export interface DaySchedule {
  dayOfWeek: number;
  startTime: number;
  endTime: number;
  isActive: boolean;
}

interface WeeklyScheduleProps {
  schedule: DaySchedule[];
  onChange: (schedule: DaySchedule[]) => void;
  disabled?: boolean;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const DAY_ABBR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function WeeklySchedule({ schedule, onChange, disabled = false }: WeeklyScheduleProps) {
  const handleDayChange = (dayOfWeek: number, startTime: number, endTime: number) => {
    const newSchedule = schedule.map((day) =>
      day.dayOfWeek === dayOfWeek
        ? { ...day, startTime, endTime, isActive: startTime >= 0 && endTime >= 0 }
        : day,
    );
    onChange(newSchedule);
  };

  const sortedSchedule = [...schedule].sort((a, b) => a.dayOfWeek - b.dayOfWeek);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-2 text-center text-sm font-medium">
        {DAY_ABBR.map((day, idx) => (
          <div key={idx} className="rounded-md bg-muted p-2">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {sortedSchedule.map((day) => (
          <div
            key={day.dayOfWeek}
            className="flex min-h-[60px] items-center justify-center rounded-md border p-2"
          >
            <TimeRangeInput
              startTime={day.isActive ? day.startTime : -1}
              endTime={day.isActive ? day.endTime : -1}
              onChange={(start, end) => handleDayChange(day.dayOfWeek, start, end)}
              disabled={disabled}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function getDefaultWeeklySchedule(): DaySchedule[] {
  return Array.from({ length: 7 }, (_, i) => ({
    dayOfWeek: i,
    startTime: 540,
    endTime: 1020,
    isActive: i >= 1 && i <= 5,
  }));
}

export { DAY_NAMES };
