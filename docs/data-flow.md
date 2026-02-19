# Data Flow Documentation

## Overview

This document describes how data flows through the OpenCalendar system, from user interactions to database persistence and external integrations.

## User Flows

### 1. User Registration Flow

```
┌──────────┐     ┌──────────────┐     ┌───────────────┐     ┌─────────┐
│  User    │────▶│  Sign Up UI  │────▶│ Better Auth   │────▶│ Create  │
│  enters  │     │  (React)     │     │  (API)        │     │ User    │
│  details │     └──────────────┘     └───────────────┘     └────┬────┘
└──────────┘                                                        │
                           ▲                                         │
                           │                                         ▼
                    ┌──────────────┐     ┌───────────────┐     ┌─────────┐
                    │  Redirect to │◀────│  Session      │◀────│ Convex  │
                    │  Dashboard   │     │  Created      │     │ Database│
                    └──────────────┘     └───────────────┘     └─────────┘
```

**Steps:**

1. User enters name, email, password in SignUpForm
2. Form submits to Better Auth signUp mutation
3. Better Auth creates auth session
4. Convex createUser mutation creates user document
5. Session cookie set, redirect to dashboard

### 2. Booking Creation Flow

```
┌──────────┐     ┌──────────────┐     ┌───────────────┐     ┌─────────┐
│  Booker  │────▶│  Select Slot │────▶│ createBooking │────▶│ Check   │
│  views   │     │  UI          │     │  Mutation     │     │ Conflict│
│  page    │     └──────────────┘     └───────────────┘     └────┬────┘
└──────────┘                                                        │
                           ▲                                         │
                           │ Available                               ▼
                    ┌──────────────┐     ┌───────────────┐     ┌─────────┐
                    │  Confirm     │◀────│  Return       │◀────│ Insert  │
                    │  Booking     │     │  booking ID   │     │ Booking │
                    └──────────────┘     └───────────────┘     └────┬────┘
                                                                        │
                                                                        ▼
                                                            ┌─────────────────────┐
                                                            │  Send Confirmation  │
                                                            │  Emails (Async)     │
                                                            └─────────────────────┘
```

**Steps:**

1. Booker views public booking page
2. Selects available time slot from getAvailableSlots query
3. Submits booking form
4. createBooking mutation:
   - Checks for conflicts (isSlotAvailable)
   - Creates booking document
   - Updates slot availability
5. Sends confirmation email to booker
6. Sends notification email to owner

### 3. Calendar Integration Flow

```
┌──────────┐     ┌──────────────┐     ┌───────────────┐     ┌─────────┐
│  User    │────▶│  Connect     │────▶│ initiate      │────▶│ Google  │
│  clicks  │     │  Calendar    │     │ GoogleOAuth   │     │ OAuth   │
│  "Connect"    │  Button      │     │               │     │ URL     │
└──────────┘     └──────────────┘     └───────────────┘     └────┬────┘
                                                                      │
                                                              ┌───────▼───────┐
                                                              │ User Authorize │
                                                              │ Google        │
                                                              └───────┬───────┘
                                                                      │
                                                              ┌───────▼───────┐
                                                              │ OAuth Callback│
                                                              │ (code)        │
                                                              └───────┬───────┘
                                                                      │
                                                              ┌───────▼───────┐
                                                              │ handleGoogle  │
                                                              │ OAuthCallback │
                                                              └───────┬───────┘
                                                                      │
                                                              ┌───────▼───────┐
                                                              │ Store Tokens  │
                                                              │ (encrypted)   │
                                                              └───────────────┘
```

**Steps:**

1. User clicks "Connect Google Calendar"
2. initiateGoogleOAuth action generates Google OAuth URL
3. User authorizes in Google
4. handleGoogleOAuthCallback receives authorization code
5. Exchanges code for access/refresh tokens
6. connectCalendar mutation stores tokens securely

### 4. Availability Management Flow

```
┌──────────┐     ┌──────────────┐     ┌───────────────┐     ┌─────────┐
│  Owner   │────▶│  Availability│────▶│ createAvail   │────▶│ Store   │
│  sets    │     │  Rules Form  │     │ abilityRule   │     │ Rule    │
│  hours   │     └──────────────┘     └───────────────┘     └─────────┘
└──────────┘                                                        │
                                                                      │
                                        ┌─────────────────────────────┘
                                        │
                    ┌───────────────────▼───────────────────┐
                    │  getAvailableSlots (Query)          │
                    │  - Read availabilityRules           │
                    │  - Read bookings (conflicts)        │
                    │  - Apply user settings              │
                    │  - Calculate free slots             │
                    └─────────────────────────────────────┘
```

## Data Synchronization

### Real-time Updates

Convex provides reactive data synchronization:

1. **Subscription**: Frontend subscribes to query results
2. **Mutation**: Backend mutation modifies data
3. **Propagation**: Convex automatically updates subscribers
4. **Re-render**: React components update with new data

```
User A (Book) ──▶ Mutation ──▶ Convex ──▶ User B (Sees update)
                  ──▶ Database       ──▶ Real-time push
```

### Calendar Sync (Two-way)

```
┌────────────────────────┐         ┌────────────────────────┐
│    Convex Database     │◀───────▶│   Google Calendar     │
└────────────────────────┘         └────────────────────────┘
         │                                    │
         ▼                                    ▼
┌────────────────────────┐         ┌────────────────────────┐
│  Pull Sync             │         │  Push Sync             │
│  (Scheduled/On-demand) │         │  (Webhooks)            │
└────────────────────────┘         └────────────────────────┘
```

## Error Handling

### Client-Side Errors

1. Form validation errors displayed inline
2. API errors shown via toast notifications
3. Network errors trigger retry logic
4. Auth errors redirect to sign-in

### Server-Side Errors

1. Convex returns typed errors via ConvexError
2. Error logged for debugging
3. Appropriate HTTP status codes for HTTP actions

## Data Validation

### Input Validation

- **Zod Schemas**: All mutation arguments validated
- **TypeScript**: Strict typing throughout
- **Convex Values**: Built-in validators for database types

### Business Logic Validation

- Username uniqueness check
- Time slot conflict detection
- Booking within availability window
- Token expiration checking

## Caching Strategy

### Frontend Cache

- **TanStack Query**: Automatic query caching
- **Optimistic Updates**: Immediate UI updates before server confirmation

### Backend Cache

- **Convex**: Built-in query result caching
- **Database Indexes**: Efficient query execution

## Security Data Flow

```
Request Flow:
1. Client ──▶ HTTPS (TLS) ──▶ Cloudflare Edge
2. Edge ──▶ Convex Function ──▶ Auth Check
3. Auth OK ──▶ Database Query/Mutation
4. Result ──▶ Client

Token Storage:
- OAuth tokens encrypted at rest in Convex
- Session tokens in HTTP-only cookies
- No sensitive data in local storage
```
