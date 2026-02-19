"use client";

import { useState, useEffect } from "react";

import { api } from "@opencalendar/backend/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TIMEZONES = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Anchorage", label: "Alaska Time (AKT)" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (HT)" },
  { value: "Europe/London", label: "GMT/BST (London)" },
  { value: "Europe/Paris", label: "Central European Time (CET)" },
  { value: "Europe/Berlin", label: "Central European Time (Berlin)" },
  { value: "Asia/Tokyo", label: "Japan Standard Time (JST)" },
  { value: "Asia/Shanghai", label: "China Standard Time (CST)" },
  { value: "Asia/Singapore", label: "Singapore Time (SGT)" },
  { value: "Asia/Dubai", label: "Gulf Standard Time (GST)" },
  { value: "Australia/Sydney", label: "Australian Eastern Time (AET)" },
  { value: "UTC", label: "UTC" },
];

export default function TimezoneSelector({ userId }: { userId: string }) {
  const user = useQuery(api.users.getUserByAuthId, { authId: userId });
  const updateTimezone = useMutation(api.users.updateUserTimezone);
  const [selectedTimezone, setSelectedTimezone] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user?.timezone) {
      setSelectedTimezone(user.timezone);
    }
  }, [user?.timezone]);

  const handleTimezoneChange = async (value: string | null) => {
    if (!user || !value) return;
    setIsSubmitting(true);
    try {
      await updateTimezone({
        userId: user._id,
        timezone: value,
      });
      setSelectedTimezone(value);
      toast.success("Timezone updated successfully");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update timezone";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const detectTimezone = () => {
    const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const found = TIMEZONES.find((tz) => tz.value === browserTimezone);
    if (found) {
      handleTimezoneChange(found.value);
    } else {
      handleTimezoneChange(browserTimezone);
    }
  };

  if (!user) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-full animate-pulse rounded bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Select
          value={selectedTimezone}
          onValueChange={handleTimezoneChange}
          disabled={isSubmitting}
        >
          <SelectTrigger className="w-[280px]">
            <SelectValue placeholder="Select timezone" />
          </SelectTrigger>
          <SelectContent>
            {TIMEZONES.map((tz) => (
              <SelectItem key={tz.value} value={tz.value}>
                {tz.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={detectTimezone} disabled={isSubmitting}>
          Auto-detect
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        All times will be displayed in your selected timezone
      </p>
    </div>
  );
}
