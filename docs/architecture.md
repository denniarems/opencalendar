# System Architecture

## Overview

OpenCalendar follows a modern full-stack architecture using a monorepo structure with Turborepo. The application consists of a React frontend, Convex backend-as-a-service, and various supporting packages.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                      React Frontend (Vite)                         │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐               │    │
│  │  │   Routes    │  │ Components  │  │   Hooks     │               │    │
│  │  │(TanStack    │  │  (shadcn)   │  │(useQuery,   │               │    │
│  │  │  Router)    │  │             │  │ useMutation)│               │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘               │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                             API LAYER                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                    Convex (Backend-as-a-Service)                  │    │
│  │                                                                     │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐               │    │
│  │  │   Queries   │  │  Mutations  │  │   Actions   │               │    │
│  │  │ (Read Data) │  │(Write Data) │  │(External    │               │    │
│  │  │             │  │             │  │   APIs)     │               │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘               │    │
│  │                                                                     │    │
│  │  ┌─────────────────────────────────────────────────────────────┐   │    │
│  │  │              Database (Convex)                               │   │    │
│  │  │  users | calendars | bookings | availabilityRules          │   │    │
│  │  └─────────────────────────────────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
          │                        │                        │
          ▼                        ▼                        ▼
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────────────┐
│  Better Auth   │   │  Google Calendar │   │      Email Service      │
│  (Authentication)│   │      API        │   │    (Transactional)      │
└─────────────────┘   └─────────────────┘   └─────────────────────────┘
```

## Component Architecture

### Frontend (apps/web)

```
src/
├── components/          # Reusable UI components
│   ├── ui/              # shadcn/ui base components
│   ├── auth/            # Authentication components
│   ├── bookings/        # Booking-related components
│   ├── calendars/       # Calendar components
│   └── layout/          # Layout components
├── routes/              # TanStack Router file-based routing
├── lib/                 # Utilities
│   ├── auth-client.ts   # Client-side auth helpers
│   └── utils.ts         # General utilities
├── hooks/               # Custom React hooks
└── styles/              # Global CSS and Tailwind
```

### Backend (packages/backend/convex)

```
convex/
├── schema.ts            # Database schema definitions
├── users.ts             # User queries and mutations
├── calendars.ts         # Calendar queries and mutations
├── bookings.ts          # Booking queries and mutations
├── availability.ts      # Availability queries and mutations
├── auth.ts              # Authentication helpers
├── cron.ts              # Scheduled jobs
├── http.ts              # HTTP endpoints
└── lib/                 # Helper libraries
    ├── google-calendar.ts
    ├── google-oauth.ts
    ├── email.ts
    ├── time-slots.ts
    └── timezone.ts
```

## Technology Stack

| Layer         | Technology           | Purpose             |
| ------------- | -------------------- | ------------------- |
| Frontend      | React 19             | UI framework        |
| Routing       | TanStack Router      | File-based routing  |
| Styling       | TailwindCSS v4       | Utility CSS         |
| UI Components | shadcn/ui            | Component library   |
| Backend       | Convex               | Reactive backend    |
| Database      | Convex               | Document database   |
| Auth          | Better Auth          | Authentication      |
| Calendar Sync | Google Calendar API  | External calendar   |
| Email         | Resend/SendGrid      | Transactional email |
| Deployment    | Cloudflare + Alchemy | Edge deployment     |
| Build         | Turborepo + Bun      | Monorepo build      |

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Cloudflare Edge                          │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Vite Build (Static Assets)                 │   │
│  │         (Served from Cloudflare Pages)                  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Convex Cloud                                │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              API Functions (Serverless)                 │   │
│  │         (Queries, Mutations, Actions)                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                  │
│                              ▼                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Convex Database                            │   │
│  │         (Reactive Document Store)                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Security Architecture

### Authentication Flow

1. User signs in via Better Auth (email/password or Google OAuth)
2. Better Auth creates a session with secure HTTP-only cookies
3. Convex queries receive the session context automatically
4. Row-level security ensures users can only access their own data

### OAuth Flow

```
User → Frontend → initiateGoogleOAuth (Convex Action)
    → Google OAuth → Authorization Code
    → handleGoogleOAuthCallback (Convex Action)
    → Exchange tokens → Store in Convex (encrypted)
```

### Data Security

- **At Rest**: Convex encrypts data at rest
- **In Transit**: All connections use TLS
- **Tokens**: OAuth tokens stored encrypted in database
- **API**: Convex functions use argument validation with Zod

## Scalability

The architecture is designed to scale automatically:

- **Convex**: Serverless functions scale to zero and infinite
- **Cloudflare**: Edge network provides global CDN and DDoS protection
- **Database**: Convex handles sharding and replication automatically

## Development Workflow

```
1. Local Development
   - Bun run dev (starts both web + convex dev)

2. Testing
   - Convex functions tested via unit tests
   - E2E tests via browser

3. Deployment
   - Git push triggers deployment
   - Cloudflare Pages for frontend
   - Convex Cloud for backend
```
