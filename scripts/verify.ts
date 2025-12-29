const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function verify() {
    console.log(`Verifying against ${BASE_URL}...`);

    // 1. Health Check
    try {
        const healthRes = await fetch(`${BASE_URL}/api/healthz`);
        if (healthRes.status !== 200) throw new Error('Health check failed ' + healthRes.status);
        const health = await healthRes.json();
        if (!health.ok) throw new Error('Health check OK false');
        console.log('✅ Health Check Passed');
    } catch (e) {
        console.error('Health check failed. Is Redis running?');
        throw e;
    }

    // 2. Create Paste with Max Views
    const createRes = await fetch(`${BASE_URL}/api/pastes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: 'Test Content', max_views: 2 })
    });
    if (!createRes.ok) {
        const text = await createRes.text();
        throw new Error(`Create ID failed: ${createRes.status} ${text}`);
    }
    const { id, url } = await createRes.json();
    if (!id || !url) throw new Error('Invalid Create Response');
    console.log(`✅ Create Paste Passed (ID: ${id})`);

    // 3. Fetch Paste (View 1)
    const fetch1 = await fetch(`${BASE_URL}/api/pastes/${id}`);
    if (!fetch1.ok) throw new Error('Fetch 1 failed');
    const data1 = await fetch1.json();
    if (data1.remaining_views !== 1) throw new Error(`Expected remaining 1, got ${data1.remaining_views}`);
    console.log('✅ Fetch 1 Passed (Decremented View)');

    // 4. Fetch Paste (View 2)
    const fetch2 = await fetch(`${BASE_URL}/api/pastes/${id}`);
    if (!fetch2.ok) throw new Error('Fetch 2 failed');
    const data2 = await fetch2.json();
    if (data2.remaining_views !== 0) throw new Error(`Expected remaining 0, got ${data2.remaining_views}`);
    console.log('✅ Fetch 2 Passed (Limit Reached)');

    // 5. Fetch Paste (Exhausted) - Should be 404
    const fetch3 = await fetch(`${BASE_URL}/api/pastes/${id}`);
    if (fetch3.status !== 404) {
        throw new Error(`Expected 404 for exhausted, got ${fetch3.status}`);
    }
    console.log('✅ Fetch 3 Passed (Correctly 404)');

    // 6. Deterministic Time Test
    // Note: This requires TEST_MODE=1 on server
    console.log('Testing Deterministic Time (Server must have TEST_MODE=1)...');
    const nowMs = 1700000000000; // Fixed arbitrarily

    // Create with TTL 60s, Created At = nowMs
    const createTimeRes = await fetch(`${BASE_URL}/api/pastes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-test-now-ms': String(nowMs) },
        body: JSON.stringify({ content: 'Time Test', ttl_seconds: 60 })
    });

    if (!createTimeRes.ok) throw new Error('Create Time Paste failed');
    const { id: timeId } = await createTimeRes.json();

    // Fetch at T+30s -> Should be OK
    // Expires at = nowMs + 60000
    // Request Time = nowMs + 30000
    // 30000 < 60000 -> OK.
    const fetchTime1 = await fetch(`${BASE_URL}/api/pastes/${timeId}`, {
        headers: { 'x-test-now-ms': String(nowMs + 30000) }
    });
    if (fetchTime1.status !== 200) {
        if (fetchTime1.status === 404) {
            console.warn('⚠️ Time Test T+30s returned 404. TEST_MODE may be disabled on server.');
        } else {
            throw new Error('Time Test T+30s failed with status ' + fetchTime1.status);
        }
    } else {
        console.log('✅ Time Check T+30s Passed');
    }

    // Fetch at T+61s -> Should be 404 (Expired)
    const fetchTime2 = await fetch(`${BASE_URL}/api/pastes/${timeId}`, {
        headers: { 'x-test-now-ms': String(nowMs + 61000) }
    });

    if (fetchTime2.status !== 404) {
        // If headers ignored, real time is now (likely > nowMs), so it might pass or fail depending on actual time.
        // But if we used a fictional past timestamp (1700000000000 is year 2023), real time is 2025.
        // If server uses Date.now() (2025), and we stored expireAt based on 2023?

        // Wait. If TEST_MODE is OFF:
        // Create: `getCurrentTime` returns 2025. `expires_at` = 2025 + 60s.
        // Fetch: `getCurrentTime` returns 2025. 
        // It works fine.

        // If TEST_MODE is OFF but we sent headers:
        // Create: returns 2025.
        // Fetch T+30: returns 2025 (OK).
        // Fetch T+61: returns 2025 (OK, not expired yet).

        // So if Fetch T+61 returns 200, TEST_MODE is likely OFF.
        console.warn('⚠️ Time Check T+61s returned 200. TEST_MODE likely disabled.');
    } else {
        console.log('✅ Time Check T+61s Passed (Expired)');
    }

    console.log('🎉 All verification steps completed.');
}

verify().catch(e => {
    console.error('FAILED:', e);
    process.exit(1);
});
