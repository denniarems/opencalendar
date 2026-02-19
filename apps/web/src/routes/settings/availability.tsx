import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  WeeklySchedule,
  getDefaultWeeklySchedule,
} from "@/components/availability/weekly-schedule";
import type { DaySchedule } from "@/components/availability/weekly-schedule";
import { AvailabilityPreview } from "@/components/availability/availability-preview";
import { ExceptionCalendar } from "@/components/availability/exception-calendar";
import { ExceptionList } from "@/components/availability/exception-list";
import { AddExceptionDialog } from "@/components/availability/add-exception-dialog";
import {
  validateWeeklySchedule,
  detectOverlappingRules,
  type ValidationError,
} from "@/lib/validations/availability";
import { toast } from "sonner";

export const Route = createFileRoute("/settings/availability")({
  component: AvailabilitySettingsPage,
});

function AvailabilitySettingsPage() {
  const session = useQuery(api.auth.getCurrentUser);
  const currentUser = useQuery(api.users.getUserByAuthId, {
    authId: session?.userId ?? "",
  });
  const availabilityRules = useQuery(
    api.availability.getAvailabilityRules,
    currentUser?._id ? { userId: currentUser._id } : "skip",
  );
  const userSettings = useQuery(
    api.availability.getUserSettings,
    currentUser?._id ? { userId: currentUser._id } : "skip",
  );
  const exceptions = useQuery(
    api.availability.getAvailabilityExceptions,
    currentUser?._id ? { userId: currentUser._id } : "skip",
  );

  const updateSettings = useMutation(api.availability.createOrUpdateUserSettings);
  const bulkUpdate = useMutation(api.availability.bulkUpdateAvailability);
  const addException = useMutation(api.availability.addException);
  const deleteException = useMutation(api.availability.deleteException);

  const [schedule, setSchedule] = useState<DaySchedule[]>(getDefaultWeeklySchedule());
  const [duration, setDuration] = useState(30);
  const [bufferTime, setBufferTime] = useState(0);
  const [minimumNotice, setMinimumNotice] = useState(30);
  const [isSaving, setIsSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [selectedExceptionDate, setSelectedExceptionDate] = useState<Date | null>(null);

  useEffect(() => {
    if (availabilityRules && availabilityRules.length > 0) {
      const newSchedule = getDefaultWeeklySchedule();
      for (const rule of availabilityRules) {
        const dayIndex = newSchedule.findIndex((d) => d.dayOfWeek === rule.dayOfWeek);
        if (dayIndex !== -1) {
          newSchedule[dayIndex] = {
            dayOfWeek: rule.dayOfWeek,
            startTime: rule.startTime,
            endTime: rule.endTime,
            isActive: rule.isActive,
          };
        }
      }
      setSchedule(newSchedule);
    }
  }, [availabilityRules]);

  useEffect(() => {
    if (userSettings) {
      setDuration(userSettings.defaultBookingDuration);
      setBufferTime(userSettings.bufferTime);
      setMinimumNotice(userSettings.minimumNotice);
    }
  }, [userSettings]);

  const validateSchedule = () => {
    const errors: ValidationError[] = [];

    const weeklyErrors = validateWeeklySchedule(schedule);
    errors.push(...weeklyErrors);

    const overlapErrors = detectOverlappingRules(schedule);
    errors.push(...overlapErrors);

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSave = async () => {
    if (!currentUser?._id) return;

    if (!validateSchedule()) {
      toast.error("Please fix validation errors before saving");
      return;
    }

    setIsSaving(true);
    try {
      await bulkUpdate({
        userId: currentUser._id,
        rules: schedule.map((day) => ({
          dayOfWeek: day.dayOfWeek,
          startTime: day.isActive ? day.startTime : 0,
          endTime: day.isActive ? day.endTime : 0,
          isActive: day.isActive,
        })),
      });

      await updateSettings({
        userId: currentUser._id,
        defaultBookingDuration: duration,
        bufferTime: bufferTime,
        minimumNotice: minimumNotice,
      });

      toast.success("Availability settings saved");
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddException = async (exception: {
    date: number;
    startTime?: number;
    endTime?: number;
    isAvailable: boolean;
    reason?: string;
  }) => {
    if (!currentUser?._id) return;

    try {
      await addException({
        userId: currentUser._id,
        ...exception,
      });
      toast.success("Exception added");
    } catch (error) {
      toast.error("Failed to add exception");
    }
  };

  const handleDeleteException = async (exceptionId: string) => {
    try {
      await deleteException({ exceptionId: exceptionId as any });
      toast.success("Exception removed");
    } catch (error) {
      toast.error("Failed to remove exception");
    }
  };

  const hasActiveDays = schedule.some((d) => d.isActive);

  return (
    <div className="container mx-auto max-w-4xl py-8">
      <h1 className="mb-6 text-3xl font-bold">Availability Settings</h1>

      {validationErrors.length > 0 && (
        <div className="mb-6 rounded-md bg-destructive/10 p-4">
          <h3 className="mb-2 font-semibold text-destructive">Validation Errors</h3>
          <ul className="list-disc pl-4 text-sm text-destructive">
            {validationErrors.map((error, i) => (
              <li key={i}>{error.message}</li>
            ))}
          </ul>
        </div>
      )}

      <Tabs defaultValue="schedule" className="space-y-6">
        <TabsList>
          <TabsTrigger value="schedule">Weekly Schedule</TabsTrigger>
          <TabsTrigger value="exceptions">Exceptions</TabsTrigger>
          <TabsTrigger value="settings">Booking Settings</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Availability</CardTitle>
              <CardDescription>Set your available hours for each day of the week</CardDescription>
            </CardHeader>
            <CardContent>
              <WeeklySchedule schedule={schedule} onChange={setSchedule} />
              <div className="mt-6 flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSchedule(getDefaultWeeklySchedule());
                    setValidationErrors([]);
                  }}
                >
                  Reset
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Schedule"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exceptions">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Add Exception</CardTitle>
                <CardDescription>Select a date to add availability exceptions</CardDescription>
              </CardHeader>
              <CardContent>
                <ExceptionCalendar
                  selectedDate={selectedExceptionDate}
                  onDateSelect={setSelectedExceptionDate}
                  exceptions={exceptions?.map((e: any) => ({
                    date: e.date,
                    isAvailable: e.isAvailable,
                  }))}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Exceptions</CardTitle>
                <CardDescription>Your scheduled availability changes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <AddExceptionDialog onAdd={handleAddException} />
                </div>
                <ExceptionList exceptions={exceptions || []} onDelete={handleDeleteException} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Booking Settings</CardTitle>
              <CardDescription>
                Configure default booking duration and other options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Default Booking Duration</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full rounded-md border p-2"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={90}>1.5 hours</option>
                  <option value={120}>2 hours</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Buffer Time Between Bookings</label>
                <select
                  value={bufferTime}
                  onChange={(e) => setBufferTime(parseInt(e.target.value))}
                  className="w-full rounded-md border p-2"
                >
                  <option value={0}>No buffer</option>
                  <option value={5}>5 minutes</option>
                  <option value={10}>10 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Minimum Notice Period</label>
                <select
                  value={minimumNotice}
                  onChange={(e) => setMinimumNotice(parseInt(e.target.value))}
                  className="w-full rounded-md border p-2"
                >
                  <option value={0}>No minimum</option>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={120}>2 hours</option>
                  <option value={240}>4 hours</option>
                  <option value={1440}>24 hours</option>
                </select>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Settings"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview">
          <AvailabilityPreview
            schedule={schedule}
            defaultDuration={duration}
            bufferTime={bufferTime}
            minimumNotice={minimumNotice}
          />
          {!hasActiveDays && (
            <p className="mt-4 text-sm text-muted-foreground">
              You haven't set any availability yet. Go to the Weekly Schedule tab to set your
              available hours.
            </p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
