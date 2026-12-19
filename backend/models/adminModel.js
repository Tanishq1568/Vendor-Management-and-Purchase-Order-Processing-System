import { query } from '../config/db.js';

const DEFAULT_ROLES = [
  {
    role: 'admin',
    permissions: [
      'manage_users',
      'manage_departments',
      'manage_vendors',
      'view_requests',
      'approve_requests',
      'manage_orders',
      'system_settings',
    ],
  },
  {
    role: 'employee',
    permissions: ['create_requests', 'view_own_requests'],
  },
  {
    role: 'manager',
    permissions: ['view_requests', 'approve_requests'],
  },
  {
    role: 'procurement',
    permissions: ['manage_vendors', 'view_requests', 'manage_orders'],
  },
];

export const initAdminTables = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS role_permissions (
      id SERIAL PRIMARY KEY,
      role VARCHAR(50) UNIQUE NOT NULL,
      permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS system_settings (
      id INTEGER PRIMARY KEY DEFAULT 1,
      company_name VARCHAR(150) NOT NULL DEFAULT 'Vendor Management System',
      currency VARCHAR(10) NOT NULL DEFAULT 'USD',
      auto_approve_limit NUMERIC(12, 2) NOT NULL DEFAULT 500,
      email_notifications BOOLEAN NOT NULL DEFAULT true,
      maintenance_mode BOOLEAN NOT NULL DEFAULT false,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  for (const item of DEFAULT_ROLES) {
    await query(
      `INSERT INTO role_permissions (role, permissions)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (role) DO NOTHING`,
      [item.role, JSON.stringify(item.permissions)]
    );
  }

  await query(
    `INSERT INTO system_settings (id)
     VALUES (1)
     ON CONFLICT (id) DO NOTHING`
  );
};

export const getAdminOverviewStats = async () => {
  const { rows: countsRows } = await query(`
    SELECT
      (SELECT COUNT(*)::int FROM users) AS total_users,
      (SELECT COUNT(*)::int FROM departments) AS total_departments,
      (SELECT COUNT(*)::int FROM vendors WHERE status = 'active') AS active_vendors,
      (SELECT COUNT(*)::int FROM vendors) AS total_vendors,
      (SELECT COUNT(*)::int FROM purchase_requests) AS total_requests,
      (SELECT COUNT(*)::int FROM purchase_requests WHERE status = 'pending') AS pending_requests,
      (SELECT COALESCE(SUM(total_amount), 0)::float FROM purchase_requests) AS total_request_value
  `);

  const { rows: recentRequests } = await query(`
    SELECT
      pr.id,
      pr.request_number AS "requestNumber",
      pr.title,
      pr.status,
      pr.priority,
      pr.total_amount::float AS "totalAmount",
      pr.created_at AS "createdAt",
      u.name AS "requesterName",
      d.name AS "departmentName"
    FROM purchase_requests pr
    LEFT JOIN users u ON u.id = pr.user_id
    LEFT JOIN departments d ON d.id = pr.department_id
    ORDER BY pr.created_at DESC
    LIMIT 5
  `);

  const stats = countsRows[0];

  return {
    stats: {
      totalUsers: stats.total_users,
      totalDepartments: stats.total_departments,
      activeVendors: stats.active_vendors,
      totalVendors: stats.total_vendors,
      totalRequests: stats.total_requests,
      pendingRequests: stats.pending_requests,
      totalRequestValue: stats.total_request_value,
    },
    recentRequests,
  };
};

export const listRolePermissions = async () => {
  const { rows } = await query(
    `SELECT id, role, permissions, updated_at AS "updatedAt"
     FROM role_permissions
     ORDER BY id ASC`
  );
  return rows;
};

export const updateRolePermissions = async (role, permissions) => {
  const { rows } = await query(
    `UPDATE role_permissions
     SET permissions = $1::jsonb,
         updated_at = NOW()
     WHERE role = $2
     RETURNING id, role, permissions, updated_at AS "updatedAt"`,
    [JSON.stringify(permissions), role]
  );
  return rows[0] || null;
};

export const getSystemSettings = async () => {
  const { rows } = await query(
    `SELECT
       id,
       company_name AS "companyName",
       currency,
       auto_approve_limit::float AS "autoApproveLimit",
       email_notifications AS "emailNotifications",
       maintenance_mode AS "maintenanceMode",
       updated_at AS "updatedAt"
     FROM system_settings
     WHERE id = 1`
  );
  return rows[0];
};

export const updateSystemSettings = async ({
  companyName,
  currency,
  autoApproveLimit,
  emailNotifications,
  maintenanceMode,
}) => {
  const { rows } = await query(
    `UPDATE system_settings
     SET company_name = $1,
         currency = $2,
         auto_approve_limit = $3,
         email_notifications = $4,
         maintenance_mode = $5,
         updated_at = NOW()
     WHERE id = 1
     RETURNING
       id,
       company_name AS "companyName",
       currency,
       auto_approve_limit::float AS "autoApproveLimit",
       email_notifications AS "emailNotifications",
       maintenance_mode AS "maintenanceMode",
       updated_at AS "updatedAt"`,
    [companyName, currency, autoApproveLimit, emailNotifications, maintenanceMode]
  );
  return rows[0];
};
