import { test } from '@jest/globals';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createJsonBackend } from '../src/services/json-delivery.js';

test('trust proxy is disabled by default and invalid values are rejected', async () => {
  const options = await createJsonBackend();
  assert.equal(createApp(null, { ...options, trustProxyHops: 0 }).get('trust proxy'), false);
  assert.throws(() => createApp(null, { ...options, trustProxyHops: -1 }), /Invalid TRUST_PROXY_HOPS/);
});

test('one verified proxy hop separates client limits and ignores spoofed leftmost addresses', async () => {
  const app = createApp(null, { ...await createJsonBackend(), trustProxyHops: 1 });
  for (let i = 0; i < 30; i++) {
    await request(app).post('/auth/login').set('X-Forwarded-For', '203.0.113.10').send({}).expect(400);
  }
  await request(app).post('/auth/login').set('X-Forwarded-For', '198.51.100.10, 203.0.113.10').send({}).expect(429);
  await request(app).post('/auth/login').set('X-Forwarded-For', '203.0.113.20').send({}).expect(400);
});
