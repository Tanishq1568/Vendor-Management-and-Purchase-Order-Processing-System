import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';

export const initUserTable = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'employee',
      profile_photo TEXT,
      reset_token_hash TEXT,
      reset_token_expires_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS profile_photo TEXT;
  `);

  const { rows } = await query('SELECT COUNT(*)::int AS count FROM users');
  if (rows[0].count === 0) {
    const defaultPasswordHash = await bcrypt.hash('Admin@123', 10);
    await query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)`,
      ['Admin User', 'admin@vendormanagement.com', defaultPasswordHash, 'admin']
    );
    console.log('Seeded default admin user: admin@vendormanagement.com / Admin@123');
  }
};

export const findUserByEmail = async (email) => {
  const { rows } = await query(
    `SELECT id, name, email, password_hash, role, profile_photo, reset_token_hash, reset_token_expires_at, created_at
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [email]
  );
  return rows[0] || null;
};

export const findUserById = async (id) => {
  const { rows } = await query(
    `SELECT id, name, email, role, profile_photo, created_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
};

export const findUserWithPasswordById = async (id) => {
  const { rows } = await query(
    `SELECT id, name, email, password_hash, role, profile_photo, created_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id]
  );
  return rows[0] || null;
};

export const updateUserProfile = async (id, { name, profilePhoto }) => {
  const { rows } = await query(
    `UPDATE users
     SET name = $1,
         profile_photo = $2,
         updated_at = NOW()
     WHERE id = $3
     RETURNING id, name, email, role, profile_photo, created_at`,
    [name, profilePhoto, id]
  );
  return rows[0] || null;
};

export const sanitizeUser = ({
  id,
  name,
  email,
  role,
  profile_photo: profilePhoto,
  created_at: createdAt,
}) => ({
  id,
  name,
  email,
  role,
  profilePhoto: profilePhoto || null,
  createdAt,
});

export const listUsers = async () => {
  const { rows } = await query(
    `SELECT id, name, email, role, profile_photo, created_at
     FROM users
     ORDER BY id DESC`
  );
  return rows.map(sanitizeUser);
};

export const createUser = async ({ name, email, passwordHash, role = 'employee' }) => {
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, LOWER($2), $3, $4)
     RETURNING id, name, email, role, profile_photo, created_at`,
    [name, email, passwordHash, role]
  );
  return rows[0];
};

export const deleteUserById = async (id) => {
  const { rowCount } = await query('DELETE FROM users WHERE id = $1', [id]);
  return rowCount > 0;
};

export const saveResetToken = async (userId, tokenHash, expiresAt) => {
  await query(
    `UPDATE users
     SET reset_token_hash = $1,
         reset_token_expires_at = $2,
         updated_at = NOW()
     WHERE id = $3`,
    [tokenHash, expiresAt, userId]
  );
};

export const findUserByValidResetToken = async (tokenHash) => {
  const { rows } = await query(
    `SELECT id, name, email, role
     FROM users
     WHERE reset_token_hash = $1
       AND reset_token_expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  );
  return rows[0] || null;
};

export const updateUserPassword = async (userId, passwordHash) => {
  await query(
    `UPDATE users
     SET password_hash = $1,
         reset_token_hash = NULL,
         reset_token_expires_at = NULL,
         updated_at = NOW()
     WHERE id = $2`,
    [passwordHash, userId]
  );
};
