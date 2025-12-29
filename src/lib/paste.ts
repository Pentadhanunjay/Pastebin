import { redis } from '@/lib/redis';
import { getCurrentTime } from '@/lib/time';

const LUA_SCRIPT = `
  local key = KEYS[1]
  local now = tonumber(ARGV[1])

  if redis.call("EXISTS", key) == 0 then
    return nil
  end

  local fields = redis.call("HMGET", key, "content", "expires_at", "max_views", "views_consumed")
  local content = fields[1]
  local expires_at = tonumber(fields[2])
  local max_views = tonumber(fields[3])
  local views_consumed = tonumber(fields[4])

  if expires_at ~= -1 and now > expires_at then
    return "EXPIRED"
  end

  if max_views ~= -1 and views_consumed >= max_views then
    return "LIMIT_EXCEEDED"
  end

  local new_views = redis.call("HINCRBY", key, "views_consumed", 1)
  
  return {content, expires_at, max_views, new_views}
`;

export type PasteData = {
    content: string;
    remaining_views: number | null;
    expires_at: string | null;
};

export type PasteResult =
    | { status: 'OK'; data: PasteData }
    | { status: 'NOT_FOUND' }
    | { status: 'EXPIRED' }
    | { status: 'LIMIT_EXCEEDED' };

export async function consumePaste(id: string): Promise<PasteResult> {
    const now = await getCurrentTime();
    const key = `paste:${id}`;

    // Upstash SDK eval signature: (script, keys, args)
    // return type is directly the result
    const result = await redis.eval(LUA_SCRIPT, [key], [now]);

    if (result === null) {
        return { status: 'NOT_FOUND' };
    }

    if (result === 'EXPIRED') {
        return { status: 'EXPIRED' };
    }

    if (result === 'LIMIT_EXCEEDED') {
        return { status: 'LIMIT_EXCEEDED' };
    }

    // Result is strictly typed as unknown, cast to expected tuple
    const [content, expiresAtRaw, maxViewsRaw, currentViews] = result as [string, number, number, number];

    const maxViews = maxViewsRaw === -1 ? null : maxViewsRaw;
    const expiresAt = expiresAtRaw === -1 ? null : new Date(expiresAtRaw).toISOString();

    let remaining_views = null;
    if (maxViews !== null) {
        remaining_views = Math.max(0, maxViews - currentViews);
    }

    return {
        status: 'OK',
        data: {
            content,
            remaining_views,
            expires_at: expiresAt
        }
    };
}
