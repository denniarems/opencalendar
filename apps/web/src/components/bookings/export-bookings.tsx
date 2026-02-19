import { useMutation } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Booking {
  _id: string;
  bookerEmail: string;
  bookerName: string;
  startTime: number;
  endTime: number;
  status: string;
  notes?: string;
  createdAt: number;
}

interface ExportBookingsProps {
  bookings: Booking[];
  className?: string;
}

export function ExportBookings({ bookings, className }: ExportBookingsProps) {
  const handleExport = () => {
    if (bookings.length === 0) {
      toast.error("No bookings to export");
      return;
    }

    const headers = [
      "Date",
      "Start Time",
      "End Time",
      "Booker Name",
      "Booker Email",
      "Status",
      "Notes",
      "Created At",
    ];

    const rows = bookings.map((booking) => {
      const startDate = new Date(booking.startTime);
      const endDate = new Date(booking.endTime);
      const createdDate = new Date(booking.createdAt);

      return [
        startDate.toLocaleDateString(),
        startDate.toLocaleTimeString(),
        endDate.toLocaleTimeString(),
        booking.bookerName,
        booking.bookerEmail,
        booking.status,
        booking.notes || "",
        createdDate.toLocaleString(),
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bookings-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Bookings exported successfully");
  };

  return (
    <Button variant="outline" onClick={handleExport} className={className}>
      <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      Export CSV
    </Button>
  );
}
