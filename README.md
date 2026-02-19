# OpenCalendar

OpenCalendar is a YouCanBook.me clone - a scheduling and booking management platform that allows users to create public booking pages, manage availability, and sync with external calendars.

## Features

- **User Authentication** - Sign up/sign in with email or Google OAuth via Better Auth
- **Public Booking Pages** - Share your personalized booking link with others
- **Availability Management** - Set your working hours and availability rules
- **Calendar Integration** - Two-way sync with Google Calendar
- **Booking Management** - View, cancel, and reschedule bookings
- **Timezone Support** - Automatic timezone detection and conversion

## Tech Stack

| Layer          | Technology                             |
| -------------- | -------------------------------------- |
| Frontend       | React 19 + TanStack Router + Vite      |
| Styling        | TailwindCSS v4 + shadcn/ui             |
| Backend        | Convex (reactive backend-as-a-service) |
| Authentication | Better Auth                            |
| Build          | Turborepo + Bun                        |
| Deployment     | Cloudflare via Alchemy                 |

## Project Structure

```
opencalendar/
├── apps/
│   └── web/                    # React frontend application
│       ├── src/
│       │   ├── components/    # React UI components
│       │   ├── routes/        # TanStack Router routes
│       │   ├── lib/           # Utilities and helpers
│       │   └── styles/        # Global CSS styles
│       └── package.json
├── packages/
│   ├── backend/               # Convex backend
│   │   └── convex/
│   │       ├── schema.ts     # Database schema definitions
│   │       ├── users.ts      # User queries and mutations
│   │       ├── calendars.ts  # Calendar queries and mutations
│   │       ├── bookings.ts   # Booking queries and mutations
│   │       ├── availability.ts # Availability rules
│   │       └── lib/          # Helper libraries
│   ├── env/                  # Environment variables
│   └── config/               # Shared TypeScript config
├── docs/                      # Documentation
└── plans/                     # Project planning
```

## Prerequisites

- **Bun** (v1.0+) - Install from [bun.sh](https://bun.sh)
- **Node.js** (v18+) - Required for some native dependencies
- **Google Cloud Console** - For OAuth credentials (production)

## Getting Started

### 1. Clone and Install

```bash
# Clone the repository
git clone https://github.com/your-org/opencalendar.git
cd opencalendar

# Install dependencies
bun install
```

### 2. Convex Setup

This project uses Convex as the backend. Run the setup command:

```bash
bun run dev:setup
```

Follow the prompts to:

- Create a new Convex project (or connect to existing)
- Sign in to your Convex account
- Configure your project name

### 3. Environment Variables

Copy the example environment file and fill in your values:

```bash
# Copy environment template
cp packages/env/.env.example packages/env/.env.local

# Or for production
cp packages/env/.env.production.example packages/env/.env.production
```

Required environment variables:

| Variable               | Description                                                    | Required         |
| ---------------------- | -------------------------------------------------------------- | ---------------- |
| `BETTER_AUTH_SECRET`   | Secret for session encryption (run: `openssl rand -base64 32`) | Yes              |
| `SITE_URL`             | Your site URL (e.g., `https://opencalendar.example.com`)       | Yes              |
| `GOOGLE_CLIENT_ID`     | Google OAuth Client ID from Google Cloud Console               | Yes              |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret                                     | Yes              |
| `CONVEX_DEPLOYMENT`    | Convex deployment URL (set via `npx convex env set`)           | Yes (production) |

### 4. Start Development Server

```bash
# Start all applications (web + Convex dev)
bun run dev

# Or start only the web app
bun run dev:web

# Or start only Convex dev server
bun run dev:server
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

## Available Scripts

### Root Scripts

| Command               | Description                                 |
| --------------------- | ------------------------------------------- |
| `bun run dev`         | Start all apps in development mode          |
| `bun run build`       | Build all applications for production       |
| `bun run check-types` | Run TypeScript type checking                |
| `bun run check`       | Run Oxlint and Oxfmt (linting & formatting) |

### Web App (apps/web)

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `bun run dev:web` | Start web application (port 3001) |
| `bun run build`   | Build for production              |
| `bun run serve`   | Preview production build          |

### Backend (packages/backend)

| Command             | Description              |
| ------------------- | ------------------------ |
| `bun run dev`       | Run Convex dev server    |
| `bun run dev:setup` | Configure Convex project |
| `bun run dashboard` | Open Convex dashboard    |

## Google OAuth Setup

### Development

For local development, you can use Google's OAuth playground or create a test project:

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google Calendar API
4. Configure OAuth consent screen:
   - User Type: External
   - Add your development email as a test user
5. Create OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:3001/api/auth/callback/google`
6. Copy Client ID and Secret to `.env.local`

### Production

1. Configure OAuth consent screen with verified domain
2. Add authorized domains for your production URL
3. Update redirect URIs for production
4. Complete Google's verification process (if needed)

## Database Schema

The application uses four main collections in Convex:

### Users Collection

Stores user profile information linked to Better Auth accounts.

```typescript
interface User {
  _id: Id<"users">;
  authId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  timezone: string;
  createdAt: number;
  updatedAt: number;
}
```

### Calendars Collection

Stores connected external calendar accounts.

```typescript
interface Calendar {
  _id: Id<"calendars">;
  userId: Id<"users">;
  provider: "google";
  externalCalendarId: string;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: number;
  syncStatus: "active" | "inactive" | "error" | "syncing";
  lastSyncedAt?: number;
  createdAt: number;
}
```

### AvailabilityRules Collection

Stores user-defined availability windows.

```typescript
interface AvailabilityRule {
  _id: Id<"availabilityRules">;
  userId: Id<"users">;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: number; // minutes from midnight
  endTime: number;
  isRecurring: boolean;
  startDate?: number;
  endDate?: number;
  isActive: boolean;
  createdAt: number;
}
```

### Bookings Collection

Stores confirmed appointments.

```typescript
interface Booking {
  _id: Id<"bookings">;
  ownerId: Id<"users">;
  bookerId?: Id<"users">;
  bookerEmail: string;
  bookerName: string;
  startTime: number; // milliseconds epoch
  endTime: number;
  status: "confirmed" | "cancelled" | "rescheduled" | "pending";
  externalEventId?: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}
```

## Deployment (Cloudflare via Alchemy)

### Prerequisites

- Cloudflare account
- Alchemy account (or use Cloudflare directly)

### Development Deployment

```bash
cd apps/web
bun run alchemy dev
```

### Production Deployment

```bash
cd apps/web
bun run deploy
```

### Useful Commands

```bash
# Preview production build locally
bun run serve

# View deployment status
bun run alchemy deployments

# Destroy deployment (irreversible!)
bun run destroy
```

For more details, see the guide on [Deploying to Cloudflare with Alchemy](https://www.better-t-stack.dev/docs/guides/cloudflare-alchemy).

## API Reference

### Authentication

- `POST /api/auth/signin` - Sign in with email/password
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/signout` - Sign out
- `GET /api/auth/callback/google` - Google OAuth callback

### User Queries

- `query getCurrentUser` - Get authenticated user
- `query getUserByAuthId` - Get user by auth ID
- `query getUserProfile` - Get public profile

### Calendar Queries

- `query getConnectedCalendars` - List user's calendars
- `query getCalendarById` - Get specific calendar

### Availability Queries

- `query getAvailabilityRules` - List availability rules
- `query getAvailableSlots` - Calculate available time slots

### Booking Queries

- `query getBookings` - List bookings (paginated)
- `query getUpcomingBookings` - List upcoming bookings
- `query getPublicBookingPage` - Get public booking page data

### Mutations

- `mutation createUser` - Create user document
- `mutation updateUser` - Update user profile
- `mutation connectCalendar` - Connect external calendar
- `mutation disconnectCalendar` - Remove calendar
- `mutation createAvailabilityRule` - Add availability rule
- `mutation createBooking` - Create new booking
- `mutation cancelBooking` - Cancel booking
- `mutation rescheduleBooking` - Reschedule booking

## Development Guidelines

### Code Style

- Use **strict TypeScript** - No `any` types
- Use **oxlint** and **oxfmt** for linting/formatting
- Use path aliases: `@/*` for imports in web app
- Follow the existing code patterns in each module

### Adding New Features

1. Define schema changes in `packages/backend/convex/schema.ts`
2. Create queries/mutations in appropriate files
3. Add React components in `apps/web/src/components/`
4. Add routes in `apps/web/src/routes/`
5. Update tests in `packages/backend/convex/__tests__/`

### Testing

Currently, this project does not have a test framework configured. Tests can be added using Vitest or Bun test.

## Troubleshooting

### Convex Connection Issues

```bash
# Check Convex status
npx convex status

# Reset Convex dev data
npx convex dev --reset
```

### OAuth Issues

- Ensure redirect URIs match exactly in Google Cloud Console
- Check that client ID/secret are correct in `.env.local`
- Verify your Google Cloud project has Calendar API enabled

### Build Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules
bun install

# Clear bun cache
bun pm cache clear
```

## License

MIT
