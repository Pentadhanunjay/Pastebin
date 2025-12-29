import { headers } from 'next/headers';

export async function getCurrentTime(): Promise<number> {
    if (process.env.TEST_MODE === '1') {
        try {
            const headersList = await headers();
            const testNow = headersList.get('x-test-now-ms');
            if (testNow) {
                const parsed = parseInt(testNow, 10);
                if (!isNaN(parsed)) {
                    return parsed;
                }
            }
        } catch (e) {
            // Fallback if headers() is called outside request context (though implementation should ensure context)
            console.warn('getCurrentTime called outside request context or failed to read headers:', e);
        }
    }
    return Date.now();
}
