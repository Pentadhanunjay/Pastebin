# Pastebin-Lite

A serverless-ready, secure pastebin application built with Next.js and Redis.

## Features
- **Secure Persistence**: Uses Redis for storage (compatible with Upstash/Vercel KV).
- **Ephemeral Pastes**: Support for TTL (Time-to-Live) and Max Views.
- **Atomic Operations**: Guarantees view limits are never exceeded using Lua scripts.
- **Deterministic Time Testing**: Test capability to simulate expiration logic via headers.
- **Safety**: XSS-safe HTML view and JSON APIs.

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: Redis
- **Styling**: Tailwind CSS

## Prerequisites
- Node.js 18+
- Redis Server (local or remote)

## Persistence
The application uses Redis explicitly for persistence to ensure state survives serverless function restarts. We use a standardized Hash structure for storing paste metadata and Lua scripts for atomic view counting.

## Setup & Run

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   Copy `.env.example` to `.env.local` and set your Redis URL.
   ```bash
   cp .env.example .env.local
   # Edit .env.local if your Redis is not at localhost:6379
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Testing

To verify the application logic, including deterministic time handling:

1. Ensure the server is running on `http://localhost:3000`.
2. Run the verification script:
   ```bash
   npx tsx scripts/verify.ts
   ```

## Deployment
This application is ready for Vercel.
1. Push to GitHub.
2. Import project in Vercel.
3. Add `REDIS_URL` environment variable (e.g., from Vercel KV).
4. Deploy.
