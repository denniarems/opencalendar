export interface AvailabilityRule {
  dayOfWeek: number;
  startTime: number;
  endTime: number;
  isActive: boolean;
}

export interface ValidationError {
  field: string;
  message: string;
}

export function validateAvailabilityRule(rule: AvailabilityRule): ValidationError[] {
  const errors: ValidationError[] = [];

  if (rule.dayOfWeek < 0 || rule.dayOfWeek > 6) {
    errors.push({
      field: "dayOfWeek",
      message: "Day of week must be between 0 (Sunday) and 6 (Saturday)",
    });
  }

  if (rule.isActive) {
    if (rule.startTime < 0 || rule.startTime > 1439) {
      errors.push({
        field: "startTime",
        message: "Start time must be between 0 and 1439 minutes (midnight to 11:59 PM)",
      });
    }

    if (rule.endTime < 0 || rule.endTime > 1440) {
      errors.push({
        field: "endTime",
        message: "End time must be between 0 and 1440 minutes (midnight to 12:00 AM)",
      });
    }

    if (rule.startTime >= rule.endTime) {
      errors.push({
        field: "startTime",
        message: "Start time must be before end time",
      });
    }

    const duration = rule.endTime - rule.startTime;
    if (duration < 30) {
      errors.push({
        field: "endTime",
        message: "Time slot must be at least 30 minutes",
      });
    }
  }

  return errors;
}

export function validateWeeklySchedule(schedule: AvailabilityRule[]): ValidationError[] {
  const errors: ValidationError[] = [];

  for (const rule of schedule) {
    const ruleErrors = validateAvailabilityRule(rule);
    errors.push(...ruleErrors);
  }

  const activeRules = schedule.filter((r) => r.isActive);
  const hasAnyAvailability = activeRules.length > 0;

  if (!hasAnyAvailability) {
    errors.push({
      field: "schedule",
      message: "At least one day should have availability",
    });
  }

  return errors;
}

export function detectOverlappingRules(rules: AvailabilityRule[]): ValidationError[] {
  const errors: ValidationError[] = [];
  const activeRules = rules.filter((r) => r.isActive);

  const rulesByDay = new Map<number, AvailabilityRule[]>();
  for (const rule of activeRules) {
    const existing = rulesByDay.get(rule.dayOfWeek) || [];
    existing.push(rule);
    rulesByDay.set(rule.dayOfWeek, existing);
  }

  for (const [day, dayRules] of rulesByDay) {
    for (let i = 0; i < dayRules.length; i++) {
      for (let j = i + 1; j < dayRules.length; j++) {
        const a = dayRules[i];
        const b = dayRules[j];

        const overlaps = a.startTime < b.endTime && a.endTime > b.startTime;

        if (overlaps) {
          errors.push({
            field: `schedule.${a.dayOfWeek}`,
            message: `Overlapping availability rules on day ${a.dayOfWeek}`,
          });
        }
      }
    }
  }

  return errors;
}

export function validateBookingConstraints(params: {
  startTime: number;
  endTime: number;
  minimumNotice: number;
  bufferTime: number;
}): ValidationError[] {
  const errors: ValidationError[] = [];

  if (params.startTime >= params.endTime) {
    errors.push({
      field: "endTime",
      message: "End time must be after start time",
    });
  }

  const now = Date.now();
  const minimumStartTime = now + params.minimumNotice * 60 * 1000;

  if (params.startTime < minimumStartTime) {
    errors.push({
      field: "startTime",
      message: `Bookings must be at least ${params.minimumNotice} minutes in advance`,
    });
  }

  const duration = params.endTime - params.startTime;
  if (duration < 15 * 60 * 1000) {
    errors.push({
      field: "duration",
      message: "Booking must be at least 15 minutes",
    });
  }

  return errors;
}

export function isSlotWithinAvailability(
  slotStart: number,
  slotEnd: number,
  rules: AvailabilityRule[],
): boolean {
  const slotDate = new Date(slotStart);
  const dayOfWeek = slotDate.getDay();

  const dayRules = rules.filter((r) => r.dayOfWeek === dayOfWeek && r.isActive);

  if (dayRules.length === 0) return false;

  const slotStartMinutes = slotDate.getHours() * 60 + slotDate.getMinutes();
  const slotEndMinutes = slotEnd / 60000 - slotDate.getHours() * 60;

  for (const rule of dayRules) {
    if (slotStartMinutes >= rule.startTime && slotEndMinutes <= rule.endTime) {
      return true;
    }
  }

  return false;
}
