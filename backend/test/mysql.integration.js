import { test } from '@jest/globals';
import assert from 'node:assert/strict';
import request from 'supertest';
import { randomUUID } from 'node:crypto';

import { createApp } from '../src/app.js';
import { hashPassword } from '../src/utils/passwords.js';
import { createPool } from '../src/db/pool.js';
import { DeliveryService } from '../src/services/delivery.js';

const integrationTest =
  process.env.RUN_MYSQL_TESTS === '1' ? test : test.skip;


// TEST 1: MySQL service integration

integrationTest(
  'MySQL concurrent booking, ownership, cancellation and rebooking',
  async () => {
    const pool = createPool();
    const service = new DeliveryService(pool);

    let userId, slotId;

    try {
      const [user] = await pool.execute(
        `INSERT INTO users (email, password_hash, role)
         VALUES (?, 'TEST_HASH_NOT_FOR_LOGIN', 'carrier')`,
        [`${randomUUID()}@test.com`]
      );

      userId = user.insertId;

      const [slot] = await pool.execute(
        `INSERT INTO delivery_slots
         (start_time_utc, end_time_utc)
         VALUES ('2098-06-01 08:00:00', '2098-06-01 09:00:00')`
      );

      slotId = slot.insertId;

      const data = {
        slotId,
        carrierName: 'Test',
        truckRegistration: 'TEST123',
        contactEmail: 'test@example.com'
      };

      // 10 concurrent service calls
      const results = await Promise.allSettled(
        Array.from({ length: 10 }, () =>
          service.book(userId, data)
        )
      );

      const successful = results.filter(
        r => r.status === 'fulfilled'
      );

      const rejected = results.filter(
        r => r.status === 'rejected'
      );

      assert.equal(successful.length, 1);
      assert.equal(rejected.length, 9);

      for (const result of rejected) {
        assert.equal(result.reason.status, 409);
      }

      const booking = successful[0].value;

      // Get own booking details
const details = await service.getBooking(
  userId,
  booking.id
);

assert.equal(details.id, booking.id);
assert.equal(details.status, 'active');
assert.equal(details.slot_id, slotId);

// Prevent access to another carrier's booking
await assert.rejects(
  service.getBooking(userId + 1, booking.id),
  e => e.status === 404
);

// Nonexistent booking
await assert.rejects(
  service.getBooking(userId, 2147483647),
  e => e.status === 404
);

      // Ownership protection
      await assert.rejects(
        service.cancel(userId + 1, booking.id),
        e => e.status === 404
      );

      // Cancellation
      await service.cancel(userId, booking.id);

      // Repeated cancellation protection
      await assert.rejects(
        service.cancel(userId, booking.id),
        e => e.status === 409
      );

      // Rebooking after cancellation
      await service.book(userId, data);

      const [[count]] = await pool.execute(
        `SELECT COUNT(*) AS total
         FROM bookings
         WHERE slot_id = ? AND status = 'active'`,
        [slotId]
      );

      assert.equal(count.total, 1);

      console.log('Service concurrency results:', {
        successful: successful.length,
        rejected: rejected.length,
        activeBookings: count.total
      });

    } finally {
      if (userId) {
        await pool.execute(
          'DELETE FROM bookings WHERE carrier_user_id = ?',
          [userId]
        );
      }

      if (slotId) {
        await pool.execute(
          'DELETE FROM delivery_slots WHERE id = ?',
          [slotId]
        );
      }

      if (userId) {
        await pool.execute(
          'DELETE FROM users WHERE id = ?',
          [userId]
        );
      }

      await pool.end();
    }
  },
  15000
);


// TEST 2: HTTP API concurrency with real MySQL

integrationTest(
  '10 concurrent HTTP booking requests from two carriers',
  async () => {
    const pool = createPool();
    const app = createApp(pool);

    const users = [];
    let slotId;

    try {
      const password = 'TestPassword123!';
      const passwordHash = await hashPassword(password);

      // Create two test carriers
      for (let i = 0; i < 2; i++) {
        const email = `${randomUUID()}@test.com`;

        const [user] = await pool.execute(
          `INSERT INTO users (email, password_hash, role)
           VALUES (?, ?, 'carrier')`,
          [email, passwordHash]
        );

        users.push({
          id: user.insertId,
          email
        });
      }

      // Create test delivery slot
      const [slot] = await pool.execute(
        `INSERT INTO delivery_slots
         (start_time_utc, end_time_utc)
         VALUES ('2098-06-02 08:00:00', '2098-06-02 09:00:00')`
      );

      slotId = slot.insertId;

      // Authenticate both carriers
      for (const user of users) {
        const login = await request(app)
          .post('/auth/login')
          .send({
            email: user.email,
            password
          });

        assert.equal(login.status, 200);

        user.token = login.body.token;
        assert.ok(user.token);
      }

      // Send 10 concurrent HTTP requests
      const responses = await Promise.all(
        Array.from({ length: 10 }, (_, index) => {
          const user = users[index % users.length];

          return request(app)
            .post('/bookings')
            .set('Authorization', `Bearer ${user.token}`)
            .send({
              slotId,
              carrierName: `Test Carrier ${index % 2 + 1}`,
              truckRegistration: 'TEST123',
              contactEmail: user.email
            });
        })
      );

      const successful = responses.filter(
        r => r.status === 201
      );

      const conflicts = responses.filter(
        r => r.status === 409
      );

      const serverErrors = responses.filter(
        r => r.status >= 500
      );

      // Verify HTTP responses
      assert.equal(successful.length, 1);
      assert.equal(conflicts.length, 9);
      assert.equal(serverErrors.length, 0);

      // Verify real database state
      const [[count]] = await pool.execute(
        `SELECT COUNT(*) AS total
         FROM bookings
         WHERE slot_id = ? AND status = 'active'`,
        [slotId]
      );

      assert.equal(count.total, 1);

      console.log('HTTP concurrency results:', {
        successful: successful.length,
        conflicts: conflicts.length,
        serverErrors: serverErrors.length,
        activeBookings: count.total
      });

    } finally {
      // Remove test bookings
      for (const user of users) {
        await pool.execute(
          'DELETE FROM bookings WHERE carrier_user_id = ?',
          [user.id]
        );
      }

      // Remove test slot
      if (slotId) {
        await pool.execute(
          'DELETE FROM delivery_slots WHERE id = ?',
          [slotId]
        );
      }

      // Remove test users
      for (const user of users) {
        await pool.execute(
          'DELETE FROM users WHERE id = ?',
          [user.id]
        );
      }

      await pool.end();
    }
  },
  15000
);
integrationTest('MySQL carrier registration persists credentials and rejects duplicates', async () => {
  const pool = createPool();
  const app = createApp(pool);
  const email = `${randomUUID()}@test.com`;
  const password = 'RegistrationTest123!';
  try {
    const result = await request(app).post('/auth/register')
      .send({ email, password, role: 'warehouse_staff' }).expect(201);
    assert.deepEqual(result.body.user, { id: result.body.user.id, email, role: 'carrier' });
    const [[row]] = await pool.execute('SELECT role, password_hash FROM users WHERE email = ?', [email]);
    assert.equal(row.role, 'carrier');
    assert.match(row.password_hash, /^scrypt\$/);
    await request(app).post('/auth/register').send({ email, password }).expect(409);
    await request(app).post('/auth/login').send({ email, password }).expect(200);
  } finally {
    await pool.execute('DELETE FROM users WHERE email = ?', [email]);
    await pool.end();
  }
}, 15000);
