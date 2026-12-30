import { pool, query } from '../config/db.js';

export const initPurchaseOrderTables = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS purchase_orders (
      id SERIAL PRIMARY KEY,
      po_number VARCHAR(40) UNIQUE NOT NULL,
      request_id INTEGER REFERENCES purchase_requests(id) ON DELETE SET NULL,
      vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
      created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status VARCHAR(30) NOT NULL DEFAULT 'issued',
      total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
      expected_delivery_date DATE,
      notes TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS purchase_order_items (
      id SERIAL PRIMARY KEY,
      purchase_order_id INTEGER NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
      item_name VARCHAR(160) NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
      line_total NUMERIC(12, 2) NOT NULL DEFAULT 0
    );
  `);
};

export const findPurchaseOrderById = async (id) => {
  const { rows } = await query(
    `SELECT
       po.id,
       po.po_number AS "poNumber",
       po.request_id AS "requestId",
       po.vendor_id AS "vendorId",
       po.created_by AS "createdBy",
       po.status,
       po.total_amount::float AS "totalAmount",
       po.expected_delivery_date AS "expectedDeliveryDate",
       po.notes,
       po.created_at AS "createdAt",
       po.updated_at AS "updatedAt",
       v.name AS "vendorName",
       v.email AS "vendorEmail",
       u.name AS "createdByName",
       pr.request_number AS "requestNumber",
       d.delivery_status AS "deliveryStatus",
       d.tracking_number AS "trackingNumber",
       d.carrier
     FROM purchase_orders po
     LEFT JOIN vendors v ON v.id = po.vendor_id
     LEFT JOIN users u ON u.id = po.created_by
     LEFT JOIN purchase_requests pr ON pr.id = po.request_id
     LEFT JOIN deliveries d ON d.purchase_order_id = po.id
     WHERE po.id = $1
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
     FROM purchase_order_items
     WHERE purchase_order_id = $1
     ORDER BY id ASC`,
    [id]
  );

  return {
    ...rows[0],
    items,
  };
};

export const listPurchaseOrders = async (status = 'all') => {
  const params = [];
  const whereClause = status && status !== 'all' ? 'WHERE po.status = $1' : '';
  if (whereClause) params.push(status);

  const { rows } = await query(
    `SELECT
       po.id,
       po.po_number AS "poNumber",
       po.request_id AS "requestId",
       po.vendor_id AS "vendorId",
       po.status,
       po.total_amount::float AS "totalAmount",
       po.expected_delivery_date AS "expectedDeliveryDate",
       po.created_at AS "createdAt",
       v.name AS "vendorName",
       pr.request_number AS "requestNumber",
       d.delivery_status AS "deliveryStatus",
       COUNT(poi.id)::int AS "itemCount"
     FROM purchase_orders po
     LEFT JOIN vendors v ON v.id = po.vendor_id
     LEFT JOIN purchase_requests pr ON pr.id = po.request_id
     LEFT JOIN deliveries d ON d.purchase_order_id = po.id
     LEFT JOIN purchase_order_items poi ON poi.purchase_order_id = po.id
     ${whereClause}
     GROUP BY po.id, v.name, pr.request_number, d.delivery_status
     ORDER BY po.created_at DESC`,
    params
  );
  return rows;
};

export const listApprovedRequestsReadyForPO = async () => {
  const { rows } = await query(`
    SELECT
      pr.id,
      pr.request_number AS "requestNumber",
      pr.title,
      pr.vendor_id AS "vendorId",
      pr.total_amount::float AS "totalAmount",
      pr.needed_by AS "neededBy",
      pr.created_at AS "createdAt",
      u.name AS "requesterName",
      d.name AS "departmentName",
      v.name AS "vendorName"
    FROM purchase_requests pr
    LEFT JOIN users u ON u.id = pr.user_id
    LEFT JOIN departments d ON d.id = pr.department_id
    LEFT JOIN vendors v ON v.id = pr.vendor_id
    WHERE pr.status = 'approved'
      AND NOT EXISTS (
        SELECT 1 FROM purchase_orders po WHERE po.request_id = pr.id AND po.status <> 'cancelled'
      )
    ORDER BY pr.updated_at DESC
  `);

  const results = [];
  for (const reqRow of rows) {
    const { rows: items } = await query(
      `SELECT item_name AS "itemName", quantity, unit_price::float AS "unitPrice"
       FROM request_items
       WHERE request_id = $1
       ORDER BY id ASC`,
      [reqRow.id]
    );
    results.push({ ...reqRow, items });
  }
  return results;
};

export const createPurchaseOrder = async ({
  requestId,
  vendorId,
  createdBy,
  status = 'issued',
  expectedDeliveryDate,
  notes = '',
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

    const poNumber = `PO-${Date.now().toString().slice(-6)}`;

    const { rows } = await client.query(
      `INSERT INTO purchase_orders (
         po_number, request_id, vendor_id, created_by, status, total_amount, expected_delivery_date, notes
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        poNumber,
        requestId || null,
        vendorId,
        createdBy,
        status,
        totalAmount,
        expectedDeliveryDate || null,
        notes,
      ]
    );

    const poId = rows[0].id;

    for (const item of computedItems) {
      await client.query(
        `INSERT INTO purchase_order_items (purchase_order_id, item_name, quantity, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5)`,
        [poId, item.itemName, item.quantity, item.unitPrice, item.lineTotal]
      );
    }

    await client.query(
      `INSERT INTO deliveries (purchase_order_id, delivery_status)
       VALUES ($1, 'processing')`,
      [poId]
    );

    await client.query('COMMIT');
    return findPurchaseOrderById(poId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const updatePurchaseOrderStatus = async (id, status) => {
  const { rows } = await query(
    `UPDATE purchase_orders
     SET status = $1,
         updated_at = NOW()
     WHERE id = $2
     RETURNING id`,
    [status, id]
  );
  if (!rows[0]) return null;
  return findPurchaseOrderById(id);
};

export const getProcurementOverview = async () => {
  const { rows } = await query(`
    SELECT
      (SELECT COUNT(*)::int FROM purchase_orders) AS total_orders,
      (SELECT COUNT(*)::int FROM purchase_orders WHERE status IN ('draft', 'issued', 'in_transit')) AS active_orders,
      (SELECT COUNT(*)::int FROM purchase_orders WHERE status = 'delivered') AS delivered_orders,
      (SELECT COUNT(*)::int FROM deliveries WHERE delivery_status IN ('dispatched', 'in_transit')) AS in_transit_deliveries,
      (SELECT COUNT(*)::int FROM vendors WHERE status = 'active') AS active_vendors,
      (SELECT COALESCE(SUM(total_amount), 0)::float FROM purchase_orders WHERE status <> 'cancelled') AS total_spend
  `);

  const recentOrders = (await listPurchaseOrders('all')).slice(0, 5);
  const approvedRequests = await listApprovedRequestsReadyForPO();
  const stats = rows[0];

  return {
    stats: {
      totalOrders: stats.total_orders,
      activeOrders: stats.active_orders,
      deliveredOrders: stats.delivered_orders,
      inTransitDeliveries: stats.in_transit_deliveries,
      activeVendors: stats.active_vendors,
      approvedRequestsWaiting: approvedRequests.length,
      totalSpend: stats.total_spend,
    },
    recentOrders,
    approvedRequests,
  };
};

export const getProcurementReportData = async () => {
  const { rows: summaryRows } = await query(`
    SELECT
      COUNT(*)::int AS total_orders,
      COUNT(*) FILTER (WHERE status = 'delivered')::int AS delivered_orders,
      COALESCE(SUM(total_amount) FILTER (WHERE status <> 'cancelled'), 0)::float AS total_spend,
      COALESCE(AVG(total_amount) FILTER (WHERE status <> 'cancelled'), 0)::float AS average_order_value
    FROM purchase_orders
  `);

  const { rows: byVendor } = await query(`
    SELECT
      v.id,
      v.name AS "vendorName",
      v.category,
      COUNT(po.id)::int AS "orderCount",
      COALESCE(SUM(po.total_amount) FILTER (WHERE po.status <> 'cancelled'), 0)::float AS "totalSpend"
    FROM vendors v
    LEFT JOIN purchase_orders po ON po.vendor_id = v.id
    GROUP BY v.id
    ORDER BY "totalSpend" DESC, v.name ASC
  `);

  const { rows: byStatus } = await query(`
    SELECT
      status,
      COUNT(*)::int AS count,
      COALESCE(SUM(total_amount), 0)::float AS amount
    FROM purchase_orders
    GROUP BY status
    ORDER BY count DESC
  `);

  const { rows: byDepartment } = await query(`
    SELECT
      COALESCE(d.name, 'Unassigned') AS "departmentName",
      COUNT(po.id)::int AS "orderCount",
      COALESCE(SUM(po.total_amount) FILTER (WHERE po.status <> 'cancelled'), 0)::float AS "totalSpend"
    FROM purchase_orders po
    LEFT JOIN purchase_requests pr ON pr.id = po.request_id
    LEFT JOIN departments d ON d.id = pr.department_id
    GROUP BY d.name
    ORDER BY "totalSpend" DESC
  `);

  const summary = summaryRows[0];

  return {
    summary: {
      totalOrders: summary.total_orders,
      deliveredOrders: summary.delivered_orders,
      totalSpend: summary.total_spend,
      averageOrderValue: Number(summary.average_order_value.toFixed(2)),
    },
    byVendor,
    byStatus,
    byDepartment,
  };
};
