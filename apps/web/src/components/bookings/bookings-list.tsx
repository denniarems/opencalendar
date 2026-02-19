import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Booking {
  _id: string;
  bookerEmail: string;
  bookerName: string;
  startTime: number;
  endTime: number;
  status: "confirmed" | "cancelled" | "rescheduled" | "pending";
  notes?: string;
  createdAt: number;
}

interface BookingsListProps {
  bookings: Booking[];
  isLoading?: boolean;
  onBookingClick?: (booking: Booking) => void;
  className?: string;
}

export function BookingsList({
  bookings,
  isLoading,
  onBookingClick,
  className,
}: BookingsListProps) {
  if (isLoading) {
    return (
      <div className={cn("space-y-3", className)}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className={cn("py-8 text-center", className)}>
        <p className="text-muted-foreground">No bookings yet</p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {bookings.map((booking) => (
        <BookingCard
          key={booking._id}
          booking={booking}
          onClick={() => onBookingClick?.(booking)}
        />
      ))}
    </div>
  );
}

interface BookingCardProps {
  booking: Booking;
  onClick?: () => void;
  className?: string;
}

export function BookingCard({ booking, onClick, className }: BookingCardProps) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusColors = {
    confirmed: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
    rescheduled: "bg-yellow-100 text-yellow-800",
    pending: "bg-blue-100 text-blue-800",
  };

  return (
    <Card className={cn(onClick && "cursor-pointer hover:bg-accent", className)} onClick={onClick}>
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-medium">{booking.bookerName}</p>
            <Badge className={statusColors[booking.status]}>{booking.status}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{booking.bookerEmail}</p>
          <p className="mt-1 text-sm">
            {formatDate(booking.startTime)} · {formatTime(booking.startTime)} -{" "}
            {formatTime(booking.endTime)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

interface BookingFiltersProps {
  filter: "all" | "upcoming" | "past" | "cancelled";
  onFilterChange: (filter: "all" | "upcoming" | "past" | "cancelled") => void;
  className?: string;
}

export function BookingFilters({ filter, onFilterChange, className }: BookingFiltersProps) {
  const filters: Array<{ value: "all" | "upcoming" | "past" | "cancelled"; label: string }> = [
    { value: "all", label: "All" },
    { value: "upcoming", label: "Upcoming" },
    { value: "past", label: "Past" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className={cn("flex gap-2", className)}>
      {filters.map((f) => (
        <Button
          key={f.value}
          variant={filter === f.value ? "default" : "outline"}
          size="sm"
          onClick={() => onFilterChange(f.value)}
        >
          {f.label}
        </Button>
      ))}
    </div>
  );
}

interface BookingStatsProps {
  userId: string;
  className?: string;
}

export function BookingStats({ userId, className }: BookingStatsProps) {
  const bookings = useQuery(api.bookings.getBookings, { userId: userId as any });
  const upcomingBookings = useQuery(api.bookings.getUpcomingBookings, { userId: userId as any });

  const now = Date.now();
  const thisMonth = new Date(now).getMonth();
  const thisYear = new Date(now).getFullYear();

  const bookingsThisMonth =
    bookings?.filter((b) => {
      const bookingDate = new Date(b.startTime);
      return bookingDate.getMonth() === thisMonth && bookingDate.getFullYear() === thisYear;
    }).length || 0;

  const cancelledCount = bookings?.filter((b) => b.status === "cancelled").length || 0;
  const cancellationRate =
    bookings && bookings.length > 0 ? Math.round((cancelledCount / bookings.length) * 100) : 0;

  const next7Days =
    upcomingBookings?.filter((b) => b.startTime <= now + 7 * 24 * 60 * 60 * 1000).length || 0;

  return (
    <div className={cn("grid gap-4 sm:grid-cols-3", className)}>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">This Month</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{bookingsThisMonth}</div>
          <p className="text-xs text-muted-foreground">bookings</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Cancellation Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{cancellationRate}%</div>
          <p className="text-xs text-muted-foreground">of all bookings</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Next 7 Days</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{next7Days}</div>
          <p className="text-xs text-muted-foreground">upcoming</p>
        </CardContent>
      </Card>
    </div>
  );
}

interface CancelBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking | null;
  onConfirm: () => void;
  isCancelling?: boolean;
}

export function CancelBookingDialog({
  open,
  onOpenChange,
  booking,
  onConfirm,
  isCancelling,
}: CancelBookingDialogProps) {
  if (!booking) return null;

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className={cn(open && "fixed inset-0 z-50 flex items-center justify-center bg-black/50")}>
      {open && (
        <div className="w-full max-w-md rounded-lg bg-background p-6 shadow-lg">
          <h2 className="text-lg font-semibold">Cancel Booking</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Are you sure you want to cancel the booking with {booking.bookerName} on{" "}
            {formatDateTime(booking.startTime)}?
          </p>
          <p className="mt-2 text-sm text-muted-foreground">This action cannot be undone.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isCancelling}>
              Keep Booking
            </Button>
            <Button variant="destructive" onClick={onConfirm} disabled={isCancelling}>
              {isCancelling ? "Cancelling..." : "Cancel Booking"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

interface RescheduleBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking | null;
  userTimezone: string;
  onConfirm: (newStartTime: number, newEndTime: number) => void;
  isRescheduling?: boolean;
  availableSlots?: { startTime: number; endTime: number }[];
}

export function RescheduleBookingDialog({
  open,
  onOpenChange,
  booking,
  userTimezone,
  onConfirm,
  isRescheduling,
  availableSlots = [],
}: RescheduleBookingDialogProps) {
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: number; endTime: number } | null>(
    null,
  );

  if (!booking) return null;

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: userTimezone,
    });
  };

  const handleConfirm = () => {
    if (selectedSlot) {
      onConfirm(selectedSlot.startTime, selectedSlot.endTime);
      setSelectedSlot(null);
    }
  };

  return (
    <div className={cn(open && "fixed inset-0 z-50 flex items-center justify-center bg-black/50")}>
      {open && (
        <div className="w-full max-w-md rounded-lg bg-background p-6 shadow-lg max-h-[80vh] overflow-y-auto">
          <h2 className="text-lg font-semibold">Reschedule Booking</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Current time: {formatDateTime(booking.startTime)}
          </p>

          <div className="mt-4">
            <label className="text-sm font-medium">Select new time</label>
            {availableSlots.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No available slots found</p>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {availableSlots.slice(0, 10).map((slot) => (
                  <button
                    key={slot.startTime}
                    onClick={() => setSelectedSlot(slot)}
                    className={cn(
                      "rounded-md border p-2 text-sm transition-colors",
                      selectedSlot?.startTime === slot.startTime
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input hover:bg-accent",
                    )}
                  >
                    {new Date(slot.startTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: userTimezone,
                    })}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                setSelectedSlot(null);
              }}
              disabled={isRescheduling}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={!selectedSlot || isRescheduling}>
              {isRescheduling ? "Rescheduling..." : "Confirm"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

interface BookingSearchProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function BookingSearch({ value, onChange, className }: BookingSearchProps) {
  return (
    <div className={cn("relative", className)}>
      <svg
        className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <input
        type="text"
        placeholder="Search by name or email..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-input bg-background py-2 pl-10 pr-4 text-sm"
      />
    </div>
  );
}
