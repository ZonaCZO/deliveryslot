import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runSmoke } from './cloud-smoke.mjs';

const frontend = 'https://frontend.example.test';
const api = 'https://api.example.test';
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

function mockFetch({ brokenCors = false, demo = false } = {}) {
  return async (url, options = {}) => {
    const path = new URL(url).pathname;
    if (url === `${frontend}/`) return new Response('<script type="module" src="/assets/index.js"></script>', { headers: { 'content-type': 'text/html' } });
    if (path === '/assets/index.js') return new Response(`const api = "${api}";`);
    if (path === '/health') return json(demo ? { status: 'ok', database: 'json' } : { status: 'ok' });
    if (path === '/bookings' && options.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
      'access-control-allow-origin': brokenCors ? 'https://wrong.example.test' : frontend,
      'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'authorization,content-type'
    } });
    if (path === '/auth/me') return json({ error: 'Authentication required' }, 401, { 'access-control-allow-origin': frontend });
    throw new Error(`Unexpected mock request: ${url}`);
  };
}

test('all read-only checks pass with a matching deployment contract', async () => {
  const results = await runSmoke(frontend, api, { fetcher: mockFetch(), report: () => {} });
  assert.equal(results.length, 4);
  assert.ok(results.every(result => result.ok));
});

test('wrong CORS and demo mode are reported as failures', async () => {
  const results = await runSmoke(frontend, api, { fetcher: mockFetch({ brokenCors: true, demo: true }), report: () => {} });
  assert.deepEqual(results.map(result => result.ok), [true, false, false, true]);
});

test('relative and credential-bearing API URLs are refused', async () => {
  await assert.rejects(runSmoke(frontend, 'api.example.test', { fetcher: mockFetch() }));
  await assert.rejects(runSmoke(frontend, 'https://user:pass@api.example.test', { fetcher: mockFetch() }), /HTTPS origin/);
});
