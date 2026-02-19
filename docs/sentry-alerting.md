# Sentry Error Alerting Setup

## Overview

This document describes how to configure error alerting rules in Sentry to get notified when critical errors occur in production.

## Environment Variables

Add the following to your environment:

```bash
# Sentry DSN (get from Sentry dashboard)
VITE_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
```

## Sentry Dashboard Configuration

### 1. Create Alert Rules

1. Go to **Alerts** → **Create Alert Rule**
2. Choose **Error Monitoring** → **Issues**

#### Critical Alert (Page Down)

- **Name**: `Critical: Production Down`
- **Condition**: `Issue occurs → Event is tagged with level:error`
- **Environment**: `production`
- **Action**: Send notification to `#ops-alerts` (Slack/Discord)
- **Frequency**: Every 1 hour

#### High Priority Alert (Booking Failure)

- **Name**: `High: Booking Mutations Failing`
- **Condition**: `Event message contains "booking" AND Level is error`
- **Environment**: `production`
- **Action**: Send notification to `#bookings` (Slack/Discord)
- **Frequency**: Every 30 minutes

#### Medium Alert (Authentication Errors)

- **Name**: `Medium: Auth Errors Spike`
- **Condition**: `Issue occurs → 10 events in 5 minutes`
- **Environment**: `production`
- **Action**: Send notification to `#auth-alerts`
- **Frequency**: Every 15 minutes

### 2. Configure Project Settings

In Sentry dashboard for your project:

1. **Settings** → **Projects** → **opencalendar**
2. **Alerts** → **Alert Behavior**
3. Enable default alerts

### 3. Slack Integration (Optional)

1. Go to **Settings** → **Integrations** → **Slack**
2. Configure workspace connection
3. Map alert rules to Slack channels

### 4. Email Notifications (Optional)

1. Go to **Settings** → **Members** → **Alerts**
2. Set up email notifications for your team

## Alert Types

| Alert Type           | Threshold      | Action       | Channel         |
| -------------------- | -------------- | ------------ | --------------- |
| Critical (site down) | 1 error        | Immediate    | PagerDuty/Slack |
| High (booking fail)  | 5 errors/5min  | Within 30min | Slack           |
| Medium (auth errors) | 10 errors/5min | Within 1hr   | Email           |
| Low (warnings)       | 20 errors/1hr  | Daily digest | None            |

## Custom Metrics

The following errors are automatically tracked:

- Authentication failures
- Booking creation failures
- Calendar sync errors
- Payment processing errors

## On-Call Rotation

For critical alerts, set up on-call rotation:

1. Create PagerDuty service for OpenCalendar
2. Connect Sentry alerts to PagerDuty
3. Configure escalation policies

## Testing Alerts

1. Trigger a test error in production
2. Verify notification is sent
3. Acknowledge alert
4. Resolve issue

## Maintenance

- Review alert rules monthly
- Adjust thresholds based on traffic
- Archive stale alerts
