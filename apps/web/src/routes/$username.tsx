import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import { toast } from "sonner";
import {
  BookingPageLayout,
  TimeSlotPicker,
  BookingForm,
  BookingSuccess,
  PublicBookingCalendar,
} from "@/components/booking/public-booking";

export const Route = createFileRoute("/$username")({
  component: PublicBookingPage,
});

type Step = "calendar" | "slots" | "form" | "success";

function PublicBookingPage() {
  const { username } = Route.useParams();
  const [step, setStep] = useState<Step>("calendar");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: number; endTime: number } | null>(
    null,
  );

  const user = useQuery(api.bookings.getPublicBookingPage, { usernameOrEmail: username });
  const availableSlots = useQuery(
    api.availability.getAvailableSlots,
    user?.userId && selectedDate
      ? { userId: user.userId, date: new Date(selectedDate).setHours(0, 0, 0, 0) }
      : "skip",
  );
  const createBooking = useMutation(api.bookings.createBooking);

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setStep("slots");
  };

  const handleSlotSelect = (slot: { startTime: number; endTime: number }) => {
    setSelectedSlot(slot);
    setStep("form");
  };

  const handleBookingSubmit = async (data: {
    bookerName: string;
    bookerEmail: string;
    notes?: string;
  }) => {
    if (!user?.userId || !selectedSlot) return;

    try {
      await createBooking({
        ownerId: user.userId,
        bookerEmail: data.bookerEmail,
        bookerName: data.bookerName,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        notes: data.notes,
      });
      setStep("success");
    } catch (error) {
      toast.error("Failed to create booking. The slot may no longer be available.");
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto max-w-2xl py-8">
        <div className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 animate-pulse rounded-full bg-muted" />
          <div className="h-6 w-48 animate-pulse rounded bg-muted mx-auto" />
          <div className="mt-2 h-4 w-32 animate-pulse rounded bg-muted mx-auto" />
        </div>
      </div>
    );
  }

  if (user === null) {
    return (
      <div className="container mx-auto max-w-2xl py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold">User Not Found</h1>
          <p className="mt-2 text-muted-foreground">
            The booking page for "{username}" does not exist.
          </p>
        </div>
      </div>
    );
  }

  const publicUser = {
    userId: user.userId,
    name: user.name,
    avatarUrl: user.avatarUrl,
    timezone: user.timezone,
    username: user.username,
  };

  return (
    <BookingPageLayout user={publicUser}>
      {step === "calendar" && (
        <PublicBookingCalendar
          userId={user.userId}
          userTimezone={user.timezone}
          selectedDate={selectedDate}
          onSelectDate={handleDateSelect}
        />
      )}

      {step === "slots" && selectedDate && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setStep("calendar")}
              className="flex items-center text-sm text-muted-foreground hover:text-foreground"
            >
              <svg className="mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back
            </button>
            <span className="font-medium">
              {selectedDate.toLocaleDateString([], {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
          <TimeSlotPicker
            slots={availableSlots || []}
            selectedSlot={selectedSlot}
            onSelectSlot={handleSlotSelect}
            timezone={user.timezone}
          />
        </div>
      )}

      {step === "form" && selectedSlot && (
        <BookingForm
          selectedSlot={selectedSlot}
          user={publicUser}
          onSubmit={handleBookingSubmit}
          onCancel={() => setStep("slots")}
        />
      )}

      {step === "success" && selectedSlot && (
        <BookingSuccess
          booking={{
            bookerName: "",
            startTime: selectedSlot.startTime,
            endTime: selectedSlot.endTime,
          }}
          user={publicUser}
        />
      )}
    </BookingPageLayout>
  );
}
