# Pastebin-Lite Walkthrough

I have implemented a production-ready, serverless-safe Pastebin application using Next.js 16 and Redis (via Upstash HTTP).

## Implementation Details

### 1. Architecture
- **Next.js App Router**: Optimized for Vercel deployment.
- **Upstash Redis (HTTP)**: Used via `@upstash/redis` SDK for serverless-friendly, connection-pool-free persistence.
- **Atomic Lua Scripts**: `src/lib/paste.ts` contains a Lua script that atomically checks expiry, max views, and increments view count in a single operation. This ensures no race conditions can exceed the view limit.

### 2. Core Features
- **Health Check (`GET /api/healthz`)**: Verifies Redis connectivity (`PING`).
- **Create Paste (`POST /api/pastes`)**: Accepts `content`, `ttl_seconds`, `max_views`. Generates a secure nanoid.
- **View Paste (API & UI)**:
    - **API (`GET /api/pastes/:id`)**: Returns JSON with remaining views and expiry.
    - **UI (`GET /p/:id`)**: Renders safe HTML.
    - **Logic**: Both share the same `consumePaste` helper which executes the Lua script.
- **Deterministic Time**: Implemented in `src/lib/time.ts`. If `TEST_MODE=1`, it respects `x-test-now-ms` header for reproducible expiry testing.

### 3. Verification
I included a verification script `scripts/verify.ts` that tests the entire flow including:
- Health checks
- Persistence (Create/Read)
- View limits (exhaustion test)
- Time-traveling (expiry test)

**Result**: All tests passed against the remote Upstash instance.

## Code Highlights

### Atomic Availability Check (Lua)
```lua
if redis.call("EXISTS", key) == 0 then return nil end
-- checks...
if max_views ~= -1 and views_consumed >= max_views then return "LIMIT_EXCEEDED" end
redis.call("HINCRBY", key, "views_consumed", 1)
```

## Deployment
This application is ready for Vercel.
1. Push to Git.
2. Import in Vercel.
3. Add Environment Variables:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
