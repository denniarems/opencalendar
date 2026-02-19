import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import type { Id } from "@opencalendar/backend/convex/_generated/dataModel";
import { cn } from "@/lib/utils";

interface PublicUser {
  userId: Id<"users">;
  name: string;
  avatarUrl?: string;
  timezone: string;
  username?: string;
}

interface TimeSlot {
  startTime: number;
  endTime: number;
}

interface UserProfileHeaderProps {
  user: PublicUser;
  className?: string;
}

export function UserProfileHeader({ user, className }: UserProfileHeaderProps) {
  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      {user.avatarUrl ? (
        <img src={user.avatarUrl} alt={user.name} className="h-20 w-20 rounded-full object-cover" />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-bold text-primary-foreground">
          {user.name.charAt(0).toUpperCase()}
        </div>
      )}
      <h1 className="mt-4 text-2xl font-bold">{user.name}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{user.timezone}</p>
    </div>
  );
}

interface BookingPageLayoutProps {
  user: PublicUser;
  children: React.ReactNode;
}

export function BookingPageLayout({ user, children }: BookingPageLayoutProps) {
  return (
    <div className="container mx-auto max-w-2xl py-8">
      <UserProfileHeader user={user} />
      <div className="mt-8">{children}</div>
    </div>
  );
}

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSelectSlot: (slot: TimeSlot) => void;
  timezone: string;
  className?: string;
}

export function TimeSlotPicker({
  slots,
  selectedSlot,
  onSelectSlot,
  timezone,
  className,
}: TimeSlotPickerProps) {
  if (slots.length === 0) {
    return (
      <div className={cn("text-center text-muted-foreground py-4", className)}>
        No available slots for this date
      </div>
    );
  }

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
    });
  };

  return (
    <div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3", className)}>
      {slots.map((slot) => (
        <button
          key={slot.startTime}
          onClick={() => onSelectSlot(slot)}
          className={cn(
            "rounded-md border px-3 py-2 text-sm transition-colors",
            selectedSlot?.startTime === slot.startTime
              ? "border-primary bg-primary text-primary-foreground"
              : "border-input hover:bg-accent hover:text-accent-foreground",
          )}
        >
          {formatTime(slot.startTime)}
        </button>
      ))}
    </div>
  );
}

interface BookingFormData {
  bookerName: string;
  bookerEmail: string;
  notes: string;
}

interface BookingFormProps {
  selectedSlot: TimeSlot;
  user: PublicUser;
  onSubmit: (data: BookingFormData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  className?: string;
}

export function BookingForm({
  selectedSlot,
  user,
  onSubmit,
  onCancel,
  isSubmitting,
  className,
}: BookingFormProps) {
  const [formData, setFormData] = useState<BookingFormData>({
    bookerName: "",
    bookerEmail: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: user.timezone,
    });
  };

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-4", className)}>
      <div className="rounded-lg border bg-card p-4">
        <h3 className="font-semibold">Selected Time</h3>
        <p className="text-muted-foreground">{formatDateTime(selectedSlot.startTime)}</p>
      </div>

      <div>
        <label htmlFor="bookerName" className="block text-sm font-medium">
          Name *
        </label>
        <input
          id="bookerName"
          type="text"
          required
          value={formData.bookerName}
          onChange={(e) => setFormData({ ...formData, bookerName: e.target.value })}
          className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="bookerEmail" className="block text-sm font-medium">
          Email *
        </label>
        <input
          id="bookerEmail"
          type="email"
          required
          value={formData.bookerEmail}
          onChange={(e) => setFormData({ ...formData, bookerEmail: e.target.value })}
          className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium">
          Notes (optional)
        </label>
        <textarea
          id="notes"
          rows={3}
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isSubmitting ? "Booking..." : "Confirm Booking"}
        </button>
      </div>
    </form>
  );
}

interface BookingSuccessProps {
  booking: {
    bookerName: string;
    startTime: number;
    endTime: number;
  };
  user: PublicUser;
  className?: string;
}

export function BookingSuccess({ booking, user, className }: BookingSuccessProps) {
  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: user.timezone,
    });
  };

  return (
    <div className={cn("text-center", className)}>
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
        <svg
          className="h-8 w-8 text-green-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="text-xl font-bold">Booking Confirmed!</h2>
      <p className="mt-2 text-muted-foreground">
        Your booking with {user.name} has been confirmed.
      </p>
      <div className="mt-6 rounded-lg border bg-card p-4 text-left">
        <p className="font-semibold">{formatDateTime(booking.startTime)}</p>
        <p className="text-sm text-muted-foreground">{booking.bookerName}</p>
      </div>
      <button
        onClick={() => window.location.reload()}
        className="mt-6 text-sm text-primary hover:underline"
      >
        Book another appointment
      </button>
    </div>
  );
}

interface PublicBookingCalendarProps {
  userId: Id<"users">;
  userTimezone: string;
  onSelectDate: (date: Date) => void;
  selectedDate: Date | null;
  className?: string;
}

export function PublicBookingCalendar({
  userId,
  userTimezone,
  onSelectDate,
  selectedDate,
  className,
}: PublicBookingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (Date | null)[] = [];

    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const days = getDaysInMonth(currentMonth);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isDateDisabled = (date: Date | null) => {
    if (!date) return true;
    return date < today;
  };

  const isDateSelected = (date: Date | null) => {
    if (!date || !selectedDate) return false;
    return date.toDateString() === selectedDate.toDateString();
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className={cn("rounded-lg border", className)}>
      <div className="flex items-center justify-between border-b p-4">
        <button
          onClick={() =>
            setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
          }
          className="rounded-md p-2 hover:bg-accent"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <span className="font-semibold">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </span>
        <button
          onClick={() =>
            setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
          }
          className="rounded-md p-2 hover:bg-accent"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 p-4 text-center">
        {dayNames.map((day) => (
          <div key={day} className="text-xs font-medium text-muted-foreground">
            {day}
          </div>
        ))}
        {days.map((date, index) => (
          <button
            key={index}
            disabled={isDateDisabled(date)}
            onClick={() => date && onSelectDate(date)}
            className={cn(
              "aspect-square rounded-md p-1 text-sm transition-colors",
              !date && "invisible",
              isDateDisabled(date) && "cursor-not-allowed text-muted-foreground opacity-50",
              isDateSelected(date) && "bg-primary text-primary-foreground",
              !isDateSelected(date) && !isDateDisabled(date) && "hover:bg-accent",
            )}
          >
            {date?.getDate()}
          </button>
        ))}
      </div>
    </div>
  );
}
