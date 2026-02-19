# Cloudflare Rate Limiting Setup

## Overview

Rate limiting helps protect your application from abuse by limiting the number of requests a client can make within a specific time window.

## Cloudflare Dashboard Configuration

To configure rate limiting in Cloudflare:

1. **Log in to Cloudflare Dashboard**
2. **Select your domain** (opencalendar)
3. **Go to Security** → **WAF** → **Rate Limiting**
4. **Create a new rule** with the following settings:

### Rule Configuration

| Setting                 | Value                               | Description                           |
| ----------------------- | ----------------------------------- | ------------------------------------- |
| Rule Name               | `API Rate Limit`                    | Descriptive name                      |
| Match                   | `http.request.uri` contains `/api/` | Apply to API endpoints                |
| Request rate            | `100` requests per `10` seconds     | Standard limit                        |
| Action                  | `Challenge`                         | Block or challenge suspicious traffic |
| If rate is greater than | `200` per `10` seconds              | Aggressive limit                      |
| Action                  | `Block`                             | Hard block for abuse                  |

### Custom Rules

For specific endpoints:

```json
{
  "if": {
    "and": [{ "http.request.uri": "contains" }, { "http.request.method": "equals" }]
  },
  "then": {
    "action": "rate_limit",
    "value": {
      "requests_per_period": 50,
      "period": 60
    }
  }
}
```

## Environment Variables

Required for production:

```bash
# Optional: Upstash Redis for distributed rate limiting
UPSTASH_REDIS_REST_URL=your-redis-url
UPSTASH_REDIS_REST_TOKEN=your-redis-token
```

## Monitoring

- Check **Security** → **Events** for rate limit triggers
- Set up **alerts** for rate limit blocks in Cloudflare dashboard
- Review **Analytics** → **Security** for attack patterns
