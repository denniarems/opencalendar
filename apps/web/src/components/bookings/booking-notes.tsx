import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@opencalendar/backend/convex/_generated/api";
import type { Id } from "@opencalendar/backend/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface BookingNotesProps {
  bookingId: Id<"bookings">;
  initialNotes?: string;
  onNotesUpdate?: (notes: string) => void;
  className?: string;
}

export function BookingNotes({
  bookingId,
  initialNotes = "",
  onNotesUpdate,
  className,
}: BookingNotesProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const updateNotes = useMutation(api.bookings.updateBookingNotes);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateNotes({ bookingId, notes });
      setIsEditing(false);
      onNotesUpdate?.(notes);
      toast.success("Notes saved");
    } catch (error) {
      toast.error("Failed to save notes");
    } finally {
      setIsSaving(false);
    }
  };

  if (isEditing) {
    return (
      <div className={cn("space-y-2", className)}>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add internal notes about this booking..."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px]"
        />
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setNotes(initialNotes);
              setIsEditing(false);
            }}
          >
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="rounded-md border bg-muted/50 p-3 min-h-[60px]">
        {notes ? (
          <p className="text-sm whitespace-pre-wrap">{notes}</p>
        ) : (
          <p className="text-sm text-muted-foreground">No notes yet</p>
        )}
      </div>
      <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
        {notes ? "Edit Notes" : "Add Notes"}
      </Button>
    </div>
  );
}
