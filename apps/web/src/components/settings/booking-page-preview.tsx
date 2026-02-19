"use client";

interface BookingPagePreviewProps {
  themeColor?: string;
  bookingDescription?: string;
  userName?: string;
}

export default function BookingPagePreview({
  themeColor = "#2563eb",
  bookingDescription = "",
  userName = "Your Name",
}: BookingPagePreviewProps) {
  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <h3 className="mb-4 text-sm font-medium">Preview</h3>
      <div className="rounded-md border bg-background p-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full" style={{ backgroundColor: themeColor }} />
            <div>
              <div className="font-semibold">{userName}</div>
              <div className="text-sm text-muted-foreground">30 min meeting</div>
            </div>
          </div>
          <div>
            <div className="text-sm font-medium">About this meeting</div>
            <div className="mt-1 text-sm text-muted-foreground">
              {bookingDescription || "No description provided"}
            </div>
          </div>
          <div>
            <div className="text-sm font-medium">Select a time</div>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM"].map((time) => (
                <button
                  key={time}
                  className="rounded border px-2 py-1 text-xs hover:bg-accent"
                  style={{ borderColor: themeColor }}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
