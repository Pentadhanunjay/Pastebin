import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function GET() {
    try {
        const status = await redis.ping();
        // Upstash returns 'PONG' string usually
        if (status !== 'PONG') {
            throw new Error(`Redis ping failed with status: ${status}`);
        }
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('Health check failed:', error);
        return NextResponse.json(
            { ok: false, error: 'Persistence layer unavailable' },
            { status: 503 }
        );
    }
}
