import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/calendars")({
  component: CalendarsPage,
});

function CalendarsPage() {
  return (
    <div className="container mx-auto max-w-4xl py-8">
      <h1 className="mb-6 text-3xl font-bold">Connected Calendars</h1>
      <div className="rounded-lg border p-8 text-center">
        <p className="text-muted-foreground">
          No calendars connected yet. Connect Google Calendar to get started!
        </p>
      </div>
    </div>
  );
}
