import { HttpError } from '../utils/errors.js';

// Shared account interface; MySQL queries stay here for the real database mode.
export function mysqlUsers(pool) {
  return {
    async createCarrier(email, passwordHash) {
      try {
        const [result] = await pool.execute(
          "INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'carrier')",
          [email, passwordHash]
        );
        return { id: result.insertId, email, role: 'carrier' };
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'Email is already registered');
        throw error;
      }
    },
    async byEmail(email) {
      const [[user]] = await pool.execute('SELECT id, email, role, password_hash FROM users WHERE email=?', [email]);
      return user;
    },
    async byId(id) {
      const [[user]] = await pool.execute('SELECT id, email, role FROM users WHERE id=?', [id]);
      return user;
    },
  };
}
