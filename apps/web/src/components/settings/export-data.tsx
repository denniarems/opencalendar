"use client";

import { useState } from "react";

import { api } from "@opencalendar/backend/convex/_generated/api";
import { useQuery } from "convex/react";
import type { Id } from "@opencalendar/backend/convex/_generated/dataModel";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ExportDataProps {
  userDbId: Id<"users">;
}

export default function ExportData({ userDbId }: ExportDataProps) {
  const [isExporting, setIsExporting] = useState(false);
  const exportData = useQuery(api.users.exportUserData, { userId: userDbId });

  const handleExport = async () => {
    if (!exportData) {
      toast.error("Data not loaded yet");
      return;
    }

    setIsExporting(true);
    try {
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `opencalendar-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("Data exported successfully");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to export data";
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  };

  const dataSummary = exportData
    ? {
        bookings: exportData.bookings.length,
        calendars: exportData.calendars.length,
        availabilityRules: exportData.availabilityRules.length,
        availabilityExceptions: exportData.availabilityExceptions.length,
        hasSettings: !!exportData.settings,
      }
    : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Export Your Data</CardTitle>
        <CardDescription>
          Download a copy of all your data including bookings, calendars, and settings.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {dataSummary && (
          <div className="rounded-lg border bg-muted/50 p-4">
            <h4 className="mb-2 text-sm font-medium">Data Summary</h4>
            <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
              <div>Bookings: {dataSummary.bookings}</div>
              <div>Calendars: {dataSummary.calendars}</div>
              <div>Availability Rules: {dataSummary.availabilityRules}</div>
              <div>Availability Exceptions: {dataSummary.availabilityExceptions}</div>
              <div>Custom Settings: {dataSummary.hasSettings ? "Yes" : "No"}</div>
            </div>
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          This export includes your profile information, bookings, connected calendars (without
          authentication tokens), availability rules, and custom settings. The data is exported in
          JSON format.
        </p>
        <Button onClick={handleExport} disabled={isExporting || !exportData}>
          {isExporting ? "Exporting..." : "Export Data"}
        </Button>
      </CardContent>
    </Card>
  );
}
