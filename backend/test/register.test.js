import { describe, test, expect, beforeEach } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createJsonBackend } from '../src/services/json-delivery.js';

let app;
const password = 'ExamplePassword123!';
const register = body => request(app).post('/auth/register').send(body);
beforeEach(async () => { app = createApp(null, await createJsonBackend()); });

describe('carrier registration', () => {
  test('creates an account and allows login, but does not grant staff access', async () => {
    const result = await register({ email: ' New@Example.com ', password, role: 'warehouse_staff' }).expect(201);
    expect(result.body).toEqual({ user: { id: expect.any(Number), email: 'new@example.com', role: 'carrier' } });
    const login = await request(app).post('/auth/login').send({ email: 'new@example.com', password }).expect(200);
    await request(app).get('/auth/me').set('Authorization', 'Bearer ' + login.body.token).expect(200, result.body.user);
    await request(app).get('/staff/schedule?date=2030-06-11').set('Authorization', 'Bearer ' + login.body.token).expect(403);
  });

  test('duplicate registration does not change existing credentials', async () => {
    await register({ email: 'CARRIER@TEST.COM', password }).expect(409);
    await request(app).post('/auth/login').send({ email: 'carrier@test.com', password: 'CarrierDemo123!' }).expect(200);
  });

  test('concurrent registration only creates one account', async () => {
    const responses = await Promise.all([
      register({ email: 'race@example.com', password }),
      register({ email: 'RACE@example.com', password })
    ]);
    expect(responses.map(r => r.status).sort()).toEqual([201, 409]);
  });

  test.each([
    {}, { email: 'wrong', password }, { email: 'ok@example.com', password: 'short' },
    { email: 'ok@example.com', password: 'x'.repeat(129) },
    { email: 'ok@example.com', password: 123456789012 }
  ])('rejects invalid registration %j', async body => {
    await register(body).expect(400);
  });

  test('registration limiter returns JSON 429', async () => {
    for (let i = 0; i < 10; i++) await register({}).expect(400);
    const response = await register({}).expect(429);
    expect(response.body.error).toMatch(/Too many registration attempts/);
  });
});
