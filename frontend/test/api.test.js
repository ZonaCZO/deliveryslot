import { test } from 'node:test'
import assert from 'node:assert/strict'
import { api, resolveApiBase } from '../src/api.js'

test('API base accepts local proxy and a complete hosted URL', () => {
  assert.equal(resolveApiBase(undefined), '/api')
  assert.equal(resolveApiBase('https://example.test/'), 'https://example.test')
  assert.throws(() => resolveApiBase('example.test'), /Invalid VITE_API_URL/)
  assert.throws(() => resolveApiBase('//example.test'), /Invalid VITE_API_URL/)
})

test('API sends method, auth and JSON body; preserves JSON errors', async t => {
  const fake = t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(url, '/api/bookings')
    assert.equal(opts.method, 'POST')
    assert.equal(opts.headers.Authorization, 'Bearer token')
    assert.equal(opts.headers['Content-Type'], 'application/json')
    assert.deepEqual(JSON.parse(opts.body), { slotId: 1 })
    return new Response(JSON.stringify({ error: 'Slot already booked' }), { status: 409 })
  })
  await assert.rejects(api('/bookings', { method: 'POST', token: 'token', body: { slotId: 1 } }),
    error => error.status === 409 && error.message === 'Slot already booked')
  assert.equal(fake.mock.callCount(), 1)
})

test('API rejects HTML instead of silently treating it as success', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('<html>Not the API</html>', { status: 200 }))
  await assert.rejects(api('/auth/login'), /Unexpected API response/)
})

test('API handles no-content responses', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }))
  assert.equal(await api('/auth/logout', { method: 'POST' }), null)
})
