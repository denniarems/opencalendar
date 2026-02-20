import { Doc } from "../_generated/dataModel";

type AvailabilityRule = Doc<"availabilityRules">;
type AvailabilityException = Doc<"availabilityExceptions">;
type Booking = Doc<"bookings">;

export interface TimeSlot {
  startTime: number;
  endTime: number;
}

export interface SlotGenerationOptions {
  slotDuration: number;
  bufferTime: number;
  minimumNotice: number;
}

const DEFAULT_OPTIONS: SlotGenerationOptions = {
  slotDuration: 30,
  bufferTime: 0,
  minimumNotice: 0,
};

export function generateTimeSlots(
  date: number,
  rules: AvailabilityRule[],
  options: SlotGenerationOptions = DEFAULT_OPTIONS,
): TimeSlot[] {
  const dayOfWeek = new Date(date).getDay();
  const dayRules = rules.filter((r) => r.dayOfWeek === dayOfWeek && r.isActive);

  if (dayRules.length === 0) return [];

  const minStart = Math.min(...dayRules.map((r) => r.startTime));
  const maxEnd = Math.max(...dayRules.map((r) => r.endTime));

  const slots: TimeSlot[] = [];
  let currentTime = minStart;

  while (currentTime + options.slotDuration <= maxEnd) {
    const slotStart = date + currentTime * 60000;
    const slotEnd = slotStart + options.slotDuration * 60000;

    if (slotStart < Date.now() + options.minimumNotice * 60000) {
      currentTime += options.slotDuration;
      continue;
    }

    const overlapsRule = dayRules.some(
      (r) => currentTime >= r.startTime && currentTime + options.slotDuration <= r.endTime,
    );

    if (overlapsRule) {
      slots.push({ startTime: slotStart, endTime: slotEnd });
    }

    currentTime += options.slotDuration;
  }

  return slots;
}

export function filterSlotsByBookings(
  slots: TimeSlot[],
  bookings: Booking[],
  bufferTime: number = 0,
): TimeSlot[] {
  return slots.filter((slot) => {
    const slotStartWithBuffer = slot.startTime - bufferTime * 60000;
    const slotEndWithBuffer = slot.endTime + bufferTime * 60000;

    const hasConflict = bookings.some(
      (booking) =>
        booking.status === "confirmed" &&
        booking.startTime < slotEndWithBuffer &&
        booking.endTime > slotStartWithBuffer,
    );

    return !hasConflict;
  });
}

export function applyExceptionToSlots(
  slots: TimeSlot[],
  exception: AvailabilityException,
  date: number,
): TimeSlot[] {
  if (
    exception.isAvailable &&
    exception.startTime !== undefined &&
    exception.endTime !== undefined
  ) {
    const exceptionStart = date + exception.startTime * 60000;
    const exceptionEnd = date + exception.endTime * 60000;

    const exceptionSlots: TimeSlot[] = [];
    let currentTime = exception.startTime;

    while (currentTime < exception.endTime) {
      const slotStart = date + currentTime * 60000;
      const slotEnd = slotStart + 30 * 60000;

      if (currentTime + 30 <= exception.endTime) {
        exceptionSlots.push({ startTime: slotStart, endTime: slotEnd });
      }
      currentTime += 30;
    }

    return [
      ...slots.filter((s) => s.startTime < exceptionStart || s.startTime >= exceptionEnd),
      ...exceptionSlots,
    ];
  } else if (!exception.isAvailable) {
    return [];
  }

  return slots;
}

export function getAvailableSlotsForDateRange(
  startDate: number,
  endDate: number,
  rules: AvailabilityRule[],
  bookings: Booking[],
  exceptions: AvailabilityException[] = [],
  options: SlotGenerationOptions = DEFAULT_OPTIONS,
): Map<number, TimeSlot[]> {
  const slotsMap = new Map<number, TimeSlot[]>();
  const currentDate = new Date(startDate);
  currentDate.setHours(0, 0, 0, 0);

  while (currentDate.getTime() < endDate) {
    const dateTimestamp = currentDate.getTime();
    const dayStart = new Date(dateTimestamp);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dateTimestamp);
    dayEnd.setHours(23, 59, 59, 999);

    let slots = generateTimeSlots(dateTimestamp, rules, options);

    const dayBookings = bookings.filter(
      (b) =>
        b.startTime >= dayStart.getTime() &&
        b.startTime < dayEnd.getTime() &&
        b.status === "confirmed",
    );
    slots = filterSlotsByBookings(slots, dayBookings, options.bufferTime);

    const dayExceptions = exceptions.filter((e) => {
      const exDate = new Date(e.date);
      return (
        exDate.getFullYear() === currentDate.getFullYear() &&
        exDate.getMonth() === currentDate.getMonth() &&
        exDate.getDate() === currentDate.getDate()
      );
    });

    for (const exception of dayExceptions) {
      slots = applyExceptionToSlots(slots, exception, dateTimestamp);
    }

    slotsMap.set(dateTimestamp, slots);

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return slotsMap;
}

export function isDateBlackout(date: number, exceptions: AvailabilityException[]): boolean {
  const checkDate = new Date(date);
  return exceptions.some((e) => {
    const exDate = new Date(e.date);
    return (
      !e.isAvailable &&
      exDate.getFullYear() === checkDate.getFullYear() &&
      exDate.getMonth() === checkDate.getMonth() &&
      exDate.getDate() === checkDate.getDate()
    );
  });
}
