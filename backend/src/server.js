import { createApp } from './app.js';
import { createJsonBackend } from './services/json-delivery.js';
const mode = process.env.DATA_MODE || 'json';
if (!['json', 'mysql'].includes(mode)) throw new Error('DATA_MODE must be json or mysql');
let pool, options;
if (mode === 'mysql') {
  const { createPool } = await import('./db/pool.js');
  pool = createPool();
  // Fail before accepting HTTP traffic when the selected database lacks its schema.
  try {
    await pool.execute('SELECT id FROM users LIMIT 0');
    await pool.execute('SELECT id FROM delivery_slots LIMIT 0');
    await pool.execute('SELECT id FROM bookings LIMIT 0');
  } catch (error) {
    await pool.end();
    throw new Error('MySQL startup failed: verify DB_NAME, connection settings and database/schema.sql', { cause: error });
  }
  options = {};
} else {
  pool = { end: async () => {} }; options = await createJsonBackend();
}
const server = createApp(pool, options).listen(Number(process.env.PORT || 3000), () => console.log(`DockPoint API ready (${mode} mode)`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  server.close(async () => { await pool.end(); process.exit(0); });
  setTimeout(() => process.exit(1), 10000).unref();
});
