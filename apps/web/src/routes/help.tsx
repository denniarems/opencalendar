import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/help")({
  component: HelpCenter,
});

function HelpCenter() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Help Center</h1>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">Getting Started</h2>
        <div className="space-y-4">
          <div className="border rounded-lg p-4">
            <h3 className="font-medium text-lg mb-2">1. Create Your Account</h3>
            <p className="text-muted-foreground">
              Sign up with your email address or use Google OAuth for quick registration.
              You&apos;ll receive a confirmation email to verify your account.
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-medium text-lg mb-2">2. Set Your Availability</h3>
            <p className="text-muted-foreground">
              Configure your working hours and availability rules in the Settings page. You can set
              different hours for each day of the week and add exceptions for holidays or time off.
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-medium text-lg mb-2">3. Connect Your Calendar</h3>
            <p className="text-muted-foreground">
              Link your Google Calendar to automatically sync your events and prevent double
              bookings. Your calendar will stay up to date automatically.
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-medium text-lg mb-2">4. Share Your Booking Page</h3>
            <p className="text-muted-foreground">
              Once your availability is set, share your unique booking page link with clients. They
              can book time slots directly based on your availability.
            </p>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">Frequently Asked Questions</h2>

        <div className="space-y-4">
          <FAQItem
            question="How do I change my availability hours?"
            answer="Go to Settings &gt; Availability. Click on any day to edit its hours, or use the bulk edit option to set the same hours for multiple days."
          />

          <FAQItem
            question="Can I block out specific dates?"
            answer="Yes! Use the &apos;Add Exception&apos; feature in your availability settings to mark specific dates as unavailable (blackout dates) or to override your regular schedule."
          />

          <FAQItem
            question="How do I connect my Google Calendar?"
            answer="Navigate to the Calendars page and click &apos;Connect Google Calendar&apos;. You&apos;ll be redirected to Google to authorize access. We only request read access to your calendar events."
          />

          <FAQItem
            question="Will my calendar sync automatically?"
            answer="Yes, your Google Calendar syncs automatically. Changes in your Google Calendar will be reflected in your available booking slots within a few minutes."
          />

          <FAQItem
            question="Can I change the duration of bookings?"
            answer="Go to Settings &gt; Booking Preferences. You can set default meeting duration (15, 30, 45, 60 minutes) and buffer time between meetings."
          />

          <FAQItem
            question="What happens when someone books a time?"
            answer="You&apos;ll receive an email notification with the booking details. The booker will also receive a confirmation email. The time slot will be marked as unavailable for others."
          />

          <FAQItem
            question="Can I cancel or reschedule a booking?"
            answer="Yes, go to your Bookings page. Click on any booking to view details, cancel, or reschedule to a different time."
          />

          <FAQItem
            question="How do I customize my booking page?"
            answer="Go to Settings &gt; Branding to add your name, profile photo, custom theme color, and a description that will appear on your booking page."
          />

          <FAQItem
            question="What timezone are bookings displayed in?"
            answer="Bookings are displayed in your local timezone as set in your profile. Your timezone is automatically detected, but you can change it in Settings."
          />

          <FAQItem
            question="Is my data secure?"
            answer="Yes, we use industry-standard encryption for all data storage. Your OAuth tokens are encrypted, and all connections use TLS. We never share your data with third parties."
          />
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Need More Help?</h2>
        <p className="text-muted-foreground mb-4">
          Can&apos;t find what you&apos;re looking for? Contact our support team.
        </p>
        <div className="border rounded-lg p-4 bg-muted/50">
          <p>
            <strong>Email:</strong> support@opencalendar.example.com
          </p>
        </div>
      </section>
    </div>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  return (
    <div className="border rounded-lg p-4">
      <h3 className="font-medium mb-2">{question}</h3>
      <p className="text-muted-foreground" dangerouslySetInnerHTML={{ __html: answer }} />
    </div>
  );
}
