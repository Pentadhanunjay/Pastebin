import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { redis } from '@/lib/redis';
import { getCurrentTime } from '@/lib/time';

const schema = z.object({
    content: z.string().min(1),
    ttl_seconds: z.number().int().min(1).optional(),
    max_views: z.number().int().min(1).optional(),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const result = schema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: 'Invalid input', details: result.error.format() },
                { status: 400 }
            );
        }

        const { content, ttl_seconds, max_views } = result.data;
        const id = nanoid(10);
        const now = await getCurrentTime();

        const expires_at = ttl_seconds ? now + ttl_seconds * 1000 : -1;
        const max_views_val = max_views ?? -1;

        const pasteData = {
            content,
            created_at: now,
            expires_at,
            max_views: max_views_val,
            views_consumed: 0,
        };

        const key = `paste:${id}`;
        const pipeline = redis.multi();

        // Upstash: hset takes key and object directly
        pipeline.hset(key, pasteData);

        if (ttl_seconds) {
            pipeline.expire(key, ttl_seconds + 86400);
        }

        // Upstash: pipeline.exec() returns Promise<Array<Result>>
        await pipeline.exec();

        const url = `${req.nextUrl.origin}/p/${id}`;

        return NextResponse.json({ id, url });
    } catch (error) {
        console.error('Create paste error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
