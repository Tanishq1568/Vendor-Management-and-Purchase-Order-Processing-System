import { pool, query } from '../config/db.js';

export const initRequestTables = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS purchase_requests (
      id SERIAL PRIMARY KEY,
      request_number VARCHAR(40) UNIQUE NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
      vendor_id INTEGER REFERENCES vendors(id) ON DELETE SET NULL,
      title VARCHAR(180) NOT NULL,
      description TEXT DEFAULT '',
      priority VARCHAR(20) NOT NULL DEFAULT 'medium',
      status VARCHAR(30) NOT NULL DEFAULT 'pending',
      total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
      needed_by DATE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS request_items (
      id SERIAL PRIMARY KEY,
      request_id INTEGER NOT NULL REFERENCES purchase_requests(id) ON DELETE CASCADE,
      item_name VARCHAR(160) NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
      line_total NUMERIC(12, 2) NOT NULL DEFAULT 0
    );
  `);
};

export const createPurchaseRequest = async ({
  userId,
  departmentId,
  vendorId,
  title,
  description,
  priority,
  neededBy,
  items,
}) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const computedItems = items.map(({ itemName, quantity, unitPrice }) => {
      const qty = Number(quantity);
      const price = Number(unitPrice);
      return {
        itemName: itemName.trim(),
        quantity: qty,
        unitPrice: price,
        lineTotal: Number((qty * price).toFixed(2)),
      };
    });

    const totalAmount = Number(
      computedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
    );

    const requestNumber = `REQ-${Date.now().toString().slice(-6)}`;

    const { rows } = await client.query(
      `INSERT INTO purchase_requests (
         request_number, user_id, department_id, vendor_id, title, description, priority, total_amount, needed_by
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [
        requestNumber,
        userId,
        departmentId || null,
        vendorId || null,
        title,
        description || '',
        priority,
        totalAmount,
        neededBy || null,
      ]
    );

    const requestId = rows[0].id;

    for (const item of computedItems) {
      await client.query(
        `INSERT INTO request_items (request_id, item_name, quantity, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5)`,
        [requestId, item.itemName, item.quantity, item.unitPrice, item.lineTotal]
      );
    }

    await client.query('COMMIT');
    return findRequestById(requestId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const listRequestsByUser = async (userId) => {
  const { rows } = await query(
    `SELECT
       pr.id,
       pr.request_number AS "requestNumber",
       pr.user_id AS "userId",
       pr.title,
       pr.priority,
       pr.status,
       pr.total_amount::float AS "totalAmount",
       pr.needed_by AS "neededBy",
       pr.created_at AS "createdAt",
       d.name AS "departmentName",
       v.name AS "vendorName",
       COUNT(ri.id)::int AS "itemCount"
     FROM purchase_requests pr
     LEFT JOIN departments d ON d.id = pr.department_id
     LEFT JOIN vendors v ON v.id = pr.vendor_id
     LEFT JOIN request_items ri ON ri.request_id = pr.id
     WHERE pr.user_id = $1
     GROUP BY pr.id, d.name, v.name
     ORDER BY pr.created_at DESC`,
    [userId]
  );
  return rows;
};

export const getEmployeeRequestSummary = async (userId) => {
  const { rows: summaryRows } = await query(
    `SELECT
       COUNT(*)::int AS total_requests,
       COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_requests,
       COUNT(*) FILTER (WHERE status = 'approved')::int AS approved_requests,
       COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected_requests,
       COALESCE(SUM(total_amount), 0)::float AS total_amount
     FROM purchase_requests
     WHERE user_id = $1`,
    [userId]
  );

  const recentRequests = (await listRequestsByUser(userId)).slice(0, 5);
  const summary = summaryRows[0];

  return {
    stats: {
      totalRequests: summary.total_requests,
      pendingRequests: summary.pending_requests,
      approvedRequests: summary.approved_requests,
      rejectedRequests: summary.rejected_requests,
      totalAmount: summary.total_amount,
    },
    recentRequests,
  };
};

export const findRequestById = async (id) => {
  const { rows } = await query(
    `SELECT
       pr.id,
       pr.request_number AS "requestNumber",
       pr.user_id AS "userId",
       pr.department_id AS "departmentId",
       pr.vendor_id AS "vendorId",
       pr.title,
       pr.description,
       pr.priority,
       pr.status,
       pr.total_amount::float AS "totalAmount",
       pr.needed_by AS "neededBy",
       pr.created_at AS "createdAt",
       pr.updated_at AS "updatedAt",
       u.name AS "requesterName",
       u.email AS "requesterEmail",
       d.name AS "departmentName",
       v.name AS "vendorName"
     FROM purchase_requests pr
     LEFT JOIN users u ON u.id = pr.user_id
     LEFT JOIN departments d ON d.id = pr.department_id
     LEFT JOIN vendors v ON v.id = pr.vendor_id
     WHERE pr.id = $1
     LIMIT 1`,
    [id]
  );

  if (!rows[0]) return null;

  const { rows: items } = await query(
    `SELECT
       id,
       item_name AS "itemName",
       quantity,
       unit_price::float AS "unitPrice",
       line_total::float AS "lineTotal"
     FROM request_items
     WHERE request_id = $1
     ORDER BY id ASC`,
    [id]
  );

  return {
    ...rows[0],
    items,
  };
};

export const cancelPurchaseRequest = async (id, userId) => {
  const { rows } = await query(
    `UPDATE purchase_requests
     SET status = 'cancelled',
         updated_at = NOW()
     WHERE id = $1
       AND user_id = $2
       AND status = 'pending'
     RETURNING id`,
    [id, userId]
  );
  if (!rows[0]) return null;
  return findRequestById(id);
};
