interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export async function sendEmail(options: SendEmailOptions): Promise<boolean> {
  console.log("Email would be sent:", {
    to: options.to,
    subject: options.subject,
    from: options.from,
  });
  return true;
}

export function generateBookingConfirmationEmail({
  bookerName,
  bookerEmail,
  ownerName,
  startTime,
  endTime,
  timezone,
}: {
  bookerName: string;
  bookerEmail: string;
  ownerName: string;
  startTime: number;
  endTime: number;
  timezone: string;
}): { subject: string; html: string } {
  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: timezone,
    });
  };

  const subject = `Booking confirmed with ${ownerName}`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="text-align: center; margin-bottom: 30px;">
    <div style="width: 60px; height: 60px; background: #22c55e; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;">
      <svg width="30" height="30" fill="none" viewBox="0 0 24 24" stroke="white" stroke-width="3">
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </div>
    <h1 style="margin-top: 20px; font-size: 24px; font-weight: bold;">Booking Confirmed!</h1>
  </div>
  
  <p>Hi ${bookerName},</p>
  
  <p>Your booking with <strong>${ownerName}</strong> has been confirmed.</p>
  
  <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin: 20px 0;">
    <p style="margin: 0; font-size: 16px; font-weight: 600;">
      ${formatDateTime(startTime)}
    </p>
    <p style="margin: 5px 0 0; color: #666;">
      Duration: ${Math.round((endTime - startTime) / 60000)} minutes
    </p>
  </div>
  
  <p style="color: #666; font-size: 14px;">
    You will receive a reminder before your appointment.
  </p>
  
  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
  
  <p style="color: #9ca3af; font-size: 12px; text-align: center;">
    Powered by OpenCalendar
  </p>
</body>
</html>
  `.trim();

  return { subject, html };
}

export function generateBookingNotificationToOwner({
  ownerName,
  ownerEmail,
  bookerName,
  bookerEmail,
  startTime,
  endTime,
  timezone,
  notes,
}: {
  ownerName: string;
  ownerEmail: string;
  bookerName: string;
  bookerEmail: string;
  startTime: number;
  endTime: number;
  timezone: string;
  notes?: string;
}): { subject: string; html: string } {
  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: timezone,
    });
  };

  const subject = `New booking from ${bookerName}`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h1 style="font-size: 24px; font-weight: bold;">New Booking</h1>
  
  <p>Hi ${ownerName},</p>
  
  <p>You have a new booking from <strong>${bookerName}</strong>.</p>
  
  <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin: 20px 0;">
    <p style="margin: 0;"><strong>Date & Time:</strong></p>
    <p style="margin: 5px 0; font-size: 16px; font-weight: 600;">
      ${formatDateTime(startTime)}
    </p>
    
    <p style="margin: 15px 0 0;"><strong>Booker:</strong></p>
    <p style="margin: 5px 0;">${bookerName} (${bookerEmail})</p>
    
    ${notes ? `<p style="margin: 15px 0 0;"><strong>Notes:</strong></p><p style="margin: 5px 0;">${notes}</p>` : ""}
  </div>
  
  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
  
  <p style="color: #9ca3af; font-size: 12px; text-align: center;">
    Powered by OpenCalendar
  </p>
</body>
</html>
  `.trim();

  return { subject, html };
}

export function generateBookingCancellationEmail({
  bookerName,
  ownerName,
  startTime,
  timezone,
}: {
  bookerName: string;
  ownerName: string;
  startTime: number;
  timezone: string;
}): { subject: string; html: string } {
  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: timezone,
    });
  };

  const subject = `Booking cancelled with ${ownerName}`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h1 style="font-size: 24px; font-weight: bold;">Booking Cancelled</h1>
  
  <p>Hi ${bookerName},</p>
  
  <p>Your booking with <strong>${ownerName}</strong> on ${formatDateTime(startTime)} has been cancelled.</p>
  
  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
  
  <p style="color: #9ca3af; font-size: 12px; text-align: center;">
    Powered by OpenCalendar
  </p>
</body>
</html>
  `.trim();

  return { subject, html };
}

export function generateBookingReminderEmail({
  bookerName,
  ownerName,
  startTime,
  timezone,
}: {
  bookerName: string;
  ownerName: string;
  startTime: number;
  timezone: string;
}): { subject: string; html: string } {
  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: timezone,
    });
  };

  const hoursUntil = Math.round((startTime - Date.now()) / (1000 * 60 * 60));
  const subject = `Reminder: Your booking with ${ownerName} is in ${hoursUntil} hours`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h1 style="font-size: 24px; font-weight: bold;">Booking Reminder</h1>
  
  <p>Hi ${bookerName},</p>
  
  <p>This is a reminder about your upcoming booking with <strong>${ownerName}</strong>.</p>
  
  <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin: 20px 0;">
    <p style="margin: 0; font-size: 16px; font-weight: 600;">
      ${formatDateTime(startTime)}
    </p>
    <p style="margin: 5px 0 0; color: #666;">
      ${hoursUntil} hours from now
    </p>
  </div>
  
  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
  
  <p style="color: #9ca3af; font-size: 12px; text-align: center;">
    Powered by OpenCalendar
  </p>
</body>
</html>
  `.trim();

  return { subject, html };
}

export function generateWelcomeEmail({
  name,
  email,
  loginUrl,
}: {
  name: string;
  email: string;
  loginUrl: string;
}): { subject: string; html: string } {
  const subject = `Welcome to OpenCalendar, ${name}!`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="text-align: center; margin-bottom: 30px;">
    <div style="width: 60px; height: 60px; background: #3b82f6; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;">
      <svg width="30" height="30" fill="none" viewBox="0 0 24 24" stroke="white" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    </div>
    <h1 style="margin-top: 20px; font-size: 24px; font-weight: bold;">Welcome to OpenCalendar!</h1>
  </div>
  
  <p>Hi ${name},</p>
  
  <p>Thank you for signing up for OpenCalendar! We're excited to help you manage your bookings and schedule.</p>
  
  <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin: 20px 0;">
    <h2 style="font-size: 18px; font-weight: 600; margin-top: 0;">Here's how to get started:</h2>
    
    <ol style="padding-left: 20px; margin-bottom: 0;">
      <li style="margin-bottom: 10px;">
        <strong>Set your availability</strong> - Configure when you're available for bookings in Settings > Availability
      </li>
      <li style="margin-bottom: 10px;">
        <strong>Connect your calendar</strong> - Link Google Calendar to prevent double bookings
      </li>
      <li style="margin-bottom: 10px;">
        <strong>Customize your page</strong> - Add your photo and theme color in Settings > Branding
      </li>
      <li>
        <strong>Share your link</strong> - Share your booking page URL with clients
      </li>
    </ol>
  </div>
  
  <div style="text-align: center; margin: 30px 0;">
    <a href="${loginUrl}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600;">
      Go to Dashboard
    </a>
  </div>
  
  <p style="color: #666; font-size: 14px;">
    If you have any questions, check out our Help Center.
  </p>
  
  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
  
  <p style="color: #9ca3af; font-size: 12px; text-align: center;">
    © ${new Date().getFullYear()} OpenCalendar. All rights reserved.
  </p>
</body>
</html>
  `.trim();

  return { subject, html };
}
