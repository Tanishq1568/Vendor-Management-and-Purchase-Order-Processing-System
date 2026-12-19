import { query } from '../config/db.js';

export const initVendorTable = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS vendors (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(40) DEFAULT '',
      category VARCHAR(80) NOT NULL DEFAULT 'General',
      status VARCHAR(30) NOT NULL DEFAULT 'active',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const { rows } = await query('SELECT COUNT(*)::int AS count FROM vendors');
  if (rows[0].count === 0) {
    await query(
      `INSERT INTO vendors (name, email, phone, category, status)
       VALUES
         ('Apex Office Supplies', 'sales@apexsupplies.com', '+1-555-0101', 'Office Supplies', 'active'),
         ('CloudCore Tech Ltd', 'billing@cloudcore.io', '+1-555-0142', 'IT Hardware', 'active')`
    );
  }
};

export const listVendors = async () => {
  const { rows } = await query(
    `SELECT id, name, email, phone, category, status, created_at AS "createdAt"
     FROM vendors
     ORDER BY id DESC`
  );
  return rows;
};

export const createVendor = async ({
  name,
  email,
  phone = '',
  category = 'General',
  status = 'active',
}) => {
  const { rows } = await query(
    `INSERT INTO vendors (name, email, phone, category, status)
     VALUES ($1, LOWER($2), $3, $4, $5)
     RETURNING id, name, email, phone, category, status, created_at AS "createdAt"`,
    [name, email, phone, category, status]
  );
  return rows[0];
};

export const updateVendorStatus = async (id, status) => {
  const { rows } = await query(
    `UPDATE vendors
     SET status = $1
     WHERE id = $2
     RETURNING id, name, email, phone, category, status, created_at AS "createdAt"`,
    [status, id]
  );
  return rows[0] || null;
};

export const deleteVendorById = async (id) => {
  const { rowCount } = await query('DELETE FROM vendors WHERE id = $1', [id]);
  return rowCount > 0;
};
