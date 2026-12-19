import { query } from '../config/db.js';

export const initDepartmentTable = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS departments (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) UNIQUE NOT NULL,
      code VARCHAR(30) UNIQUE NOT NULL,
      manager_name VARCHAR(120) DEFAULT '',
      budget NUMERIC(12, 2) NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const { rows } = await query('SELECT COUNT(*)::int AS count FROM departments');
  if (rows[0].count === 0) {
    await query(
      `INSERT INTO departments (name, code, manager_name, budget)
       VALUES
         ('Information Technology', 'IT', 'Admin User', 50000),
         ('Operations', 'OPS', 'Operations Lead', 35000),
         ('Finance', 'FIN', 'Finance Lead', 25000)`
    );
  }
};

export const listDepartments = async () => {
  const { rows } = await query(
    `SELECT id, name, code, manager_name AS "managerName", budget::float AS budget, created_at AS "createdAt"
     FROM departments
     ORDER BY id DESC`
  );
  return rows;
};

export const createDepartment = async ({ name, code, managerName = '', budget = 0 }) => {
  const { rows } = await query(
    `INSERT INTO departments (name, code, manager_name, budget)
     VALUES ($1, UPPER($2), $3, $4)
     RETURNING id, name, code, manager_name AS "managerName", budget::float AS budget, created_at AS "createdAt"`,
    [name, code, managerName, budget]
  );
  return rows[0];
};

export const deleteDepartmentById = async (id) => {
  const { rowCount } = await query('DELETE FROM departments WHERE id = $1', [id]);
  return rowCount > 0;
};
