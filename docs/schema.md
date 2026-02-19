# Database Schema Documentation

## Overview

OpenCalendar uses Convex as its database. Convex is a reactive document database that automatically handles scaling, real-time updates, and synchronization.

## Collections

### Users Collection

Stores user profile information linked to Better Auth accounts.

```typescript
// TypeScript interface
interface User {
  _id: Id<"users">;
  authId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  username?: string;
  timezone: string;
  isEmailVerified: boolean;
  createdAt: number;
  updatedAt: number;
}
```

**Indexes:**

- `authId` (unique) - For looking up users by auth provider ID
- `email` (unique) - For email-based lookups
- `username` (unique) - For public booking page URLs
- `createdAt` - For sorting by creation date

**Relationships:**

- One-to-many with `calendars`
- One-to-many with `bookings` (as owner)
- One-to-many with `availabilityRules`
- One-to-one with `userSettings`

### Calendars Collection

Stores connected external calendar accounts (e.g., Google Calendar).

```typescript
interface Calendar {
  _id: Id<"calendars">;
  userId: Id<"users">;
  provider: "google";
  externalCalendarId: string;
  accessToken: string; // Encrypted
  refreshToken: string; // Encrypted
  tokenExpiresAt: number;
  syncStatus: "active" | "inactive" | "error" | "syncing";
  lastSyncedAt?: number;
  createdAt: number;
}
```

**Indexes:**

- `userId` - For fetching user's calendars
- `provider` - For filtering by provider
- `externalCalendarId` - For external API lookups

**Relationships:**

- Many-to-one with `users`

### AvailabilityRules Collection

Stores user-defined availability windows for bookings.

```typescript
interface AvailabilityRule {
  _id: Id<"availabilityRules">;
  userId: Id<"users">;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: number; // Minutes from midnight (e.g., 540 = 9:00 AM)
  endTime: number; // Minutes from midnight
  isRecurring: boolean;
  startDate?: number; // Optional date-specific rule start
  endDate?: number; // Optional date-specific rule end
  isActive: boolean;
  createdAt: number;
}
```

**Indexes:**

- `userId` - For fetching user's rules
- `userId_dayOfWeek` (composite) - For efficient day-specific queries
- `isActive` - For filtering active rules

**Relationships:**

- Many-to-one with `users`

**Notes:**

- Time stored as minutes from midnight for timezone-independent calculations
- Example: 9:00 AM = 540 minutes, 5:00 PM = 1020 minutes

### Bookings Collection

Stores confirmed appointments.

```typescript
interface Booking {
  _id: Id<"bookings">;
  ownerId: Id<"users">;
  bookerId?: Id<"users">; // Optional: booked by registered user
  bookerEmail: string;
  bookerName: string;
  startTime: number; // Milliseconds epoch
  endTime: number; // Milliseconds epoch
  status: "confirmed" | "cancelled" | "rescheduled" | "pending";
  externalEventId?: string; // Google Calendar event ID if synced
  notes?: string;
  createdAt: number;
  updatedAt: number;
}
```

**Indexes:**

- `ownerId` - For fetching owner's bookings
- `ownerId_startTime` (composite) - For efficient range queries
- `status` - For filtering by status
- `startTime` - For time-based sorting

**Relationships:**

- Many-to-one with `users` (owner)
- Many-to-one with `users` (booker, optional)

### AvailabilityExceptions Collection

Date-specific availability overrides (e.g., holidays).

```typescript
interface AvailabilityException {
  _id: Id<"availabilityExceptions">;
  userId: Id<"users">;
  date: number; // Start of day (milliseconds epoch)
  startTime?: number; // Specific time slot (minutes from midnight)
  endTime?: number;
  isAvailable: boolean; // false = blackout, true = available override
  reason?: string;
  createdAt: number;
}
```

**Indexes:**

- `userId` - For fetching user's exceptions
- `userId_date` (composite) - For date-specific lookups

### UserSettings Collection

User preferences and booking page customization.

```typescript
interface UserSettings {
  _id: Id<"userSettings">;
  userId: Id<"users">;
  defaultBookingDuration: number; // Minutes (e.g., 30, 60)
  bufferTime: number; // Minutes between bookings
  minimumNotice: number; // Minimum notice before booking (minutes)
  themeColor?: string; // Hex color for booking page
  bookingDescription?: string; // Shown on booking page
  customFields?: any; // Custom form fields
  createdAt: number;
  updatedAt: number;
}
```

**Indexes:**

- `userId` (unique) - One settings per user

## Data Types

### Time Storage

| Field                                 | Type     | Format                | Example       |
| ------------------------------------- | -------- | --------------------- | ------------- |
| `startTime`, `endTime`                | `number` | milliseconds epoch    | 1704067200000 |
| `createdAt`, `updatedAt`              | `number` | milliseconds epoch    | 1704067200000 |
| `startTime`, `endTime` (availability) | `number` | minutes from midnight | 540 (9:00 AM) |

### Date Calculations

```javascript
// Convert minutes from midnight to time
const hours = Math.floor(minutes / 60);
const mins = minutes % 60;
console.log(`${hours}:${mins.toString().padStart(2, "0")}`);

// Convert epoch to date
const date = new Date(epoch);

// Get day of week (0-6)
const dayOfWeek = new Date(epoch).getDay();
```

## Schema Validation

All documents are validated at write time using Convex's schema system:

```typescript
// Example from schema.ts
defineSchema({
  users: defineTable({
    authId: v.string(),
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
    username: v.optional(v.string()),
    timezone: v.string(),
    isEmailVerified: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("authId", ["authId"])
    .index("email", ["email"])
    .index("username", ["username"]),
});
```

## Migrations

When schema changes are needed:

1. Update type definitions in code
2. Convex handles schema evolution automatically
3. Add migration functions for data transformations
4. Test in development before production

See [Convex Migrations Documentation](https://docs.convex.dev/database/migrations) for details.

## Best Practices

1. **Always use indexes** on fields used in queries
2. **Store timestamps** as epoch milliseconds for consistency
3. **Use optional fields** with `v.optional()` for nullable data
4. **Validate all inputs** using Zod/Convex validators
5. **Keep indexes selective** - too many indexes impact write performance
