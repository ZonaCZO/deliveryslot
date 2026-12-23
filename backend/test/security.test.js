
import { describe, test, expect, beforeEach } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createJsonBackend } from '../src/services/json-delivery.js';
import { email } from '../src/utils/validation.js';

describe('Health endpoint security', () => {
  let app;

  beforeEach(async () => {
    app = createApp(null, await createJsonBackend());
  });

  test('allows normal health requests', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body.status).toBe('ok');
  });

  test('blocks excessive health requests with HTTP 429', async () => {
    for (let i = 0; i < 60; i++) {
      await request(app).get('/health').expect(200);
    }

    await request(app).get('/health').expect(429);
  }, 30000);
});

describe('Email validation security', () => {
  test.each([
    'carrier@example.com',
    'user.name@example.com',
    'user+tag@example.com',
    'user@mail.example.com'
  ])('accepts valid email: %s', value => {
    expect(email(value)).toBe(value);
  });

  test.each([
    '',
    'invalid-email',
    'user@',
    '@example.com',
    'user@example',
    'user@@example.com',
    'user name@example.com',
    'a'.repeat(256) + '@example.com'
  ])('rejects invalid email: %s', value => {
    expect(() => email(value)).toThrow();
  });

  test('rejects oversized malicious input', () => {
    const value = 'a@' + 'a.'.repeat(5000);

    expect(() => email(value)).toThrow();
  });

  test('trims surrounding whitespace', () => {
    expect(email('  user@example.com  '))
      .toBe('user@example.com');
  });
});
