import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import {
  BookingsList,
  BookingFilters,
  BookingStats,
  BookingSearch,
  CancelBookingDialog,
  RescheduleBookingDialog,
} from "@/components/bookings/bookings-list";
import { ExportBookings } from "@/components/bookings/export-bookings";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

export const Route = createFileRoute("/bookings")({
  component: BookingsPage,
});

function BookingsPage() {
  const session = useQuery(api.auth.getCurrentUser);
  const currentUser = useQuery(api.users.getUserByAuthId, {
    authId: session?.userId ?? "",
  });

  const bookings = useQuery(
    api.bookings.getBookings,
    currentUser?._id ? { userId: currentUser._id } : "skip",
  );

  const cancelBooking = useMutation(api.bookings.cancelBooking);
  const rescheduleBooking = useMutation(api.bookings.rescheduleBooking);

  const [filter, setFilter] = useState<"all" | "upcoming" | "past" | "cancelled">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [bookingToCancel, setBookingToCancel] = useState<any>(null);
  const [bookingToReschedule, setBookingToReschedule] = useState<any>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);

  const selectedBooking = bookingToCancel || bookingToReschedule;
  const bookingDate = selectedBooking ? new Date(selectedBooking.startTime) : null;
  const dateForSlots = bookingDate ? new Date(bookingDate).setHours(0, 0, 0, 0) : null;

  const availableSlots = useQuery(
    api.availability.getAvailableSlots,
    bookingToReschedule && currentUser?._id && dateForSlots
      ? { userId: currentUser._id, date: dateForSlots }
      : "skip",
  );

  const now = Date.now();

  const filteredBookings = bookings?.filter((booking) => {
    const matchesSearch =
      searchQuery === "" ||
      booking.bookerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.bookerEmail.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    switch (filter) {
      case "upcoming":
        return booking.startTime > now && booking.status !== "cancelled";
      case "past":
        return booking.startTime <= now;
      case "cancelled":
        return booking.status === "cancelled";
      default:
        return true;
    }
  });

  const handleCancelBooking = async () => {
    if (!bookingToCancel) return;

    setIsCancelling(true);
    try {
      await cancelBooking({ bookingId: bookingToCancel._id });
      toast.success("Booking cancelled successfully");
      setBookingToCancel(null);
    } catch (error) {
      toast.error("Failed to cancel booking");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleRescheduleBooking = async (newStartTime: number, newEndTime: number) => {
    if (!bookingToReschedule) return;

    setIsRescheduling(true);
    try {
      await rescheduleBooking({
        bookingId: bookingToReschedule._id,
        startTime: newStartTime,
        endTime: newEndTime,
      });
      toast.success("Booking rescheduled successfully");
      setBookingToReschedule(null);
    } catch (error) {
      toast.error("Failed to reschedule booking");
    } finally {
      setIsRescheduling(false);
    }
  };

  const handleBookingClick = (booking: any) => {
    if (booking.status === "cancelled") return;
    if (booking.startTime > now) {
      setBookingToReschedule(booking);
    } else {
      setBookingToCancel(booking);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Bookings</h1>
        <p className="text-muted-foreground mt-2">Manage all your upcoming and past calendar events.</p>
      </div>

      {currentUser?._id && <BookingStats userId={currentUser._id} className="mb-6" />}

      <Card className="border-border/50 shadow-sm p-6 bg-card/50 backdrop-blur-sm">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <BookingFilters filter={filter} onFilterChange={setFilter} />
          <div className="flex gap-2">
            <BookingSearch value={searchQuery} onChange={setSearchQuery} className="w-full sm:w-64 bg-background" />
            <ExportBookings bookings={filteredBookings || []} />
          </div>
        </div>

        <BookingsList
          bookings={filteredBookings || []}
          isLoading={!bookings}
          onBookingClick={handleBookingClick}
        />
      </Card>

      <CancelBookingDialog
        open={!!bookingToCancel && !bookingToReschedule}
        onOpenChange={(open) => !open && setBookingToCancel(null)}
        booking={bookingToCancel}
        onConfirm={handleCancelBooking}
        isCancelling={isCancelling}
      />

      {currentUser && (
        <RescheduleBookingDialog
          open={!!bookingToReschedule}
          onOpenChange={(open) => !open && setBookingToReschedule(null)}
          booking={bookingToReschedule}
          userTimezone={currentUser.timezone || "UTC"}
          onConfirm={handleRescheduleBooking}
          isRescheduling={isRescheduling}
          availableSlots={availableSlots || []}
        />
      )}
    </div>
  );
}
