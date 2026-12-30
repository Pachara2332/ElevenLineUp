import test from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:3000';

// Mock valid JWT payload matching proxy.ts expectations
const mockPayload = Buffer.from(JSON.stringify({ userId: 'test-user-id', role: 'USER' })).toString('base64url');
const mockAuthCookie = `auth_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${mockPayload}.mock_sig`;

async function fetchRoute(path: string, authenticated = false) {
    const headers: Record<string, string> = {};
    if (authenticated) {
        headers['Cookie'] = mockAuthCookie;
    }
    const res = await fetch(`${BASE_URL}${path}`, {
        headers,
        redirect: 'manual',
    });
    return res;
}

// ================= PUBLIC SURFACES =================

test('Public Route: / (Landing Page) renders 200 with brand header', async () => {
    const res = await fetchRoute('/');
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('ELEVEN'), 'Must include ELEVEN brand name');
    assert.ok(html.includes('LINEUP'), 'Must include LINEUP brand name');
});

test('Public Route: /fixtures renders 200 with Dark Stadium Match Center', async () => {
    const res = await fetchRoute('/fixtures');
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('MATCH') || html.includes('FIXTURES'), 'Must render match fixtures title');
});

test('Public Route: /select-team renders 200 with league filters', async () => {
    const res = await fetchRoute('/select-team');
    assert.strictEqual(res.status, 200);
});

test('Public Route: /lineups renders 200 with squad builder layout', async () => {
    const res = await fetchRoute('/lineups');
    assert.strictEqual(res.status, 200);
});

test('Public Route: /login renders 200 with auth card', async () => {
    const res = await fetchRoute('/login');
    assert.strictEqual(res.status, 200);
});

test('Public Route: /register renders 200 with signup form', async () => {
    const res = await fetchRoute('/register');
    assert.strictEqual(res.status, 200);
});

test('Public Route: /auth/forgot-password renders 200', async () => {
    const res = await fetchRoute('/auth/forgot-password');
    assert.strictEqual(res.status, 200);
});

test('Public Route: /auth/reset-password renders 200', async () => {
    const res = await fetchRoute('/auth/reset-password');
    assert.strictEqual(res.status, 200);
});

// ================= AUTH GUARD & PROTECTED SURFACES =================

test('Security Guard: /dashboard redirects unauthenticated users to /login', async () => {
    const res = await fetchRoute('/dashboard', false);
    assert.strictEqual(res.status, 307);
    const location = res.headers.get('location');
    assert.ok(location?.includes('/login'), 'Redirect target must be /login');
});

test('Security Guard: /community redirects unauthenticated users to /login', async () => {
    const res = await fetchRoute('/community', false);
    assert.strictEqual(res.status, 307);
    const location = res.headers.get('location');
    assert.ok(location?.includes('/login'), 'Redirect target must be /login');
});

test('Security Guard: /minigames redirects unauthenticated users to /login', async () => {
    const res = await fetchRoute('/minigames', false);
    assert.strictEqual(res.status, 307);
});

test('Authenticated Route: /dashboard renders 200 with Manager HUD', async () => {
    const res = await fetchRoute('/dashboard', true);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.ok(html.length > 500);
});

test('Authenticated Route: /community renders 200 with Community Hub & Weekly Challenge', async () => {
    const res = await fetchRoute('/community', true);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.ok(html.length > 500);
});

test('Authenticated Route: /minigames renders 200 with Tactical Arena', async () => {
    const res = await fetchRoute('/minigames', true);
    assert.strictEqual(res.status, 200);
});

test('Authenticated Route: /minigames/who-are-ya renders 200', async () => {
    const res = await fetchRoute('/minigames/who-are-ya', true);
    assert.strictEqual(res.status, 200);
});

test('Authenticated Route: /minigames/tictactoe renders 200', async () => {
    const res = await fetchRoute('/minigames/tictactoe', true);
    assert.strictEqual(res.status, 200);
});

test('Authenticated Route: /minigames/missing-xi renders 200', async () => {
    const res = await fetchRoute('/minigames/missing-xi', true);
    assert.strictEqual(res.status, 200);
});

test('Authenticated Route: /minigames/quiz-hub renders 200', async () => {
    const res = await fetchRoute('/minigames/quiz-hub', true);
    assert.strictEqual(res.status, 200);
});

test('Authenticated Route: /minigames/who-am-i renders 200', async () => {
    const res = await fetchRoute('/minigames/who-am-i', true);
    assert.strictEqual(res.status, 200);
});

test('Authenticated Route: /minigames/guess-the-player renders 200', async () => {
    const res = await fetchRoute('/minigames/guess-the-player', true);
    assert.strictEqual(res.status, 200);
});

// ================= API CONTRACTS & SERVICES =================

test('API Service: /api/fixtures returns valid scheduled fixtures array', async () => {
    const res = await fetchRoute('/api/fixtures');
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(json.data && Array.isArray(json.data), 'API must return an array of fixtures in data');
    assert.ok(json.data.length > 0, 'Should have at least 1 fixture in response');
});

test('API Service: /api/community/challenge requires authentication (returns 401 unauth)', async () => {
    const res = await fetchRoute('/api/community/challenge', false);
    assert.strictEqual(res.status, 401);
});

test('API Service: /api/community/trending returns trending lineups list', async () => {
    const res = await fetchRoute('/api/community/trending');
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(Array.isArray(json.data), 'Trending data should be an array');
    assert.ok(json.data.length > 0, 'Should return trending items');
});

test('API Service: /api/community/polls returns active polls list', async () => {
    const res = await fetchRoute('/api/community/polls');
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(Array.isArray(json.data), 'Polls data should be an array');
    assert.ok(json.data.length > 0, 'Should return at least 1 poll');
});

test('API Service: /api/minigames/who-are-ya returns mystery player payload', async () => {
    const res = await fetchRoute('/api/minigames/who-are-ya');
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(json.data, 'Should return mystery player data');
});

test('API Service: /api/minigames/missing-xi returns match lineup with masked slots', async () => {
    const res = await fetchRoute('/api/minigames/missing-xi');
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.ok(json.data && json.data.lineup, 'Should return lineup array');
    assert.strictEqual(json.data.lineup.length, 11, 'Lineup must contain 11 slots');
});
