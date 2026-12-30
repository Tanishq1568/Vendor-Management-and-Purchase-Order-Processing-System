import { pool, query } from '../config/db.js';

export const initDeliveryTable = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS deliveries (
      id SERIAL PRIMARY KEY,
      purchase_order_id INTEGER UNIQUE NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
      tracking_number VARCHAR(80) DEFAULT '',
      carrier VARCHAR(80) DEFAULT '',
      delivery_status VARCHAR(30) NOT NULL DEFAULT 'processing',
      shipped_at TIMESTAMPTZ,
      delivered_at TIMESTAMPTZ,
      notes TEXT DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
};

export const listDeliveries = async () => {
  const { rows } = await query(`
    SELECT
      d.id,
      d.purchase_order_id AS "purchaseOrderId",
      d.tracking_number AS "trackingNumber",
      d.carrier,
      d.delivery_status AS "deliveryStatus",
      d.shipped_at AS "shippedAt",
      d.delivered_at AS "deliveredAt",
      d.notes,
      d.updated_at AS "updatedAt",
      po.po_number AS "poNumber",
      po.status AS "poStatus",
      po.total_amount::float AS "totalAmount",
      po.expected_delivery_date AS "expectedDeliveryDate",
      v.name AS "vendorName"
    FROM deliveries d
    INNER JOIN purchase_orders po ON po.id = d.purchase_order_id
    LEFT JOIN vendors v ON v.id = po.vendor_id
    ORDER BY d.updated_at DESC
  `);
  return rows;
};

export const updateDeliveryByOrderId = async ({
  purchaseOrderId,
  trackingNumber = '',
  carrier = '',
  deliveryStatus,
  notes = '',
}) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `UPDATE deliveries
       SET tracking_number = $1,
           carrier = $2,
           delivery_status = $3::varchar,
           notes = $4,
           shipped_at = CASE
             WHEN $3::text IN ('dispatched', 'in_transit', 'delivered') THEN COALESCE(shipped_at, NOW())
             ELSE shipped_at
           END,
           delivered_at = CASE
             WHEN $3::text = 'delivered' THEN COALESCE(delivered_at, NOW())
             ELSE NULL
           END,
           updated_at = NOW()
       WHERE purchase_order_id = $5
       RETURNING id`,
      [trackingNumber, carrier, deliveryStatus, notes, purchaseOrderId]
    );

    if (!rows[0]) {
      await client.query('ROLLBACK');
      return null;
    }

    if (deliveryStatus === 'delivered') {
      await client.query(
        `UPDATE purchase_orders SET status = 'delivered', updated_at = NOW() WHERE id = $1`,
        [purchaseOrderId]
      );
    } else if (deliveryStatus === 'dispatched' || deliveryStatus === 'in_transit') {
      await client.query(
        `UPDATE purchase_orders SET status = 'in_transit', updated_at = NOW() WHERE id = $1 AND status <> 'cancelled'`,
        [purchaseOrderId]
      );
    }

    await client.query('COMMIT');

    const { rows: updatedRows } = await query(
      `SELECT
         d.id,
         d.purchase_order_id AS "purchaseOrderId",
         d.tracking_number AS "trackingNumber",
         d.carrier,
         d.delivery_status AS "deliveryStatus",
         d.shipped_at AS "shippedAt",
         d.delivered_at AS "deliveredAt",
         d.notes,
         d.updated_at AS "updatedAt",
         po.po_number AS "poNumber",
         po.status AS "poStatus",
         po.total_amount::float AS "totalAmount",
         po.expected_delivery_date AS "expectedDeliveryDate",
         v.name AS "vendorName"
       FROM deliveries d
       INNER JOIN purchase_orders po ON po.id = d.purchase_order_id
       LEFT JOIN vendors v ON v.id = po.vendor_id
       WHERE d.purchase_order_id = $1`,
      [purchaseOrderId]
    );

    return updatedRows[0] || null;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
