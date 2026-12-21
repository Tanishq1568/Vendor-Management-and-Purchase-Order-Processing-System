import { pool, query } from '../config/db.js';
import { findRequestById } from './requestModel.js';

export const initApprovalTable = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS approvals (
      id SERIAL PRIMARY KEY,
      request_id INTEGER NOT NULL REFERENCES purchase_requests(id) ON DELETE CASCADE,
      approver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      decision VARCHAR(30) NOT NULL,
      comments TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
};

export const listRequestsForApprovalStatus = async (status) => {
  const { rows } = await query(
    `SELECT
       pr.id,
       pr.request_number AS "requestNumber",
       pr.title,
       pr.priority,
       pr.status,
       pr.total_amount::float AS "totalAmount",
       pr.needed_by AS "neededBy",
       pr.created_at AS "createdAt",
       u.name AS "requesterName",
       u.email AS "requesterEmail",
       d.name AS "departmentName",
       v.name AS "vendorName",
       COUNT(DISTINCT ri.id)::int AS "itemCount",
       latest.comments AS "decisionComments",
       latest.created_at AS "decidedAt",
       approver.name AS "approverName"
     FROM purchase_requests pr
     LEFT JOIN users u ON u.id = pr.user_id
     LEFT JOIN departments d ON d.id = pr.department_id
     LEFT JOIN vendors v ON v.id = pr.vendor_id
     LEFT JOIN request_items ri ON ri.request_id = pr.id
     LEFT JOIN LATERAL (
       SELECT a.approver_id, a.comments, a.created_at
       FROM approvals a
       WHERE a.request_id = pr.id
       ORDER BY a.created_at DESC
       LIMIT 1
     ) latest ON true
     LEFT JOIN users approver ON approver.id = latest.approver_id
     WHERE pr.status = $1
     GROUP BY
       pr.id,
       u.name,
       u.email,
       d.name,
       v.name,
       latest.comments,
       latest.created_at,
       approver.name
     ORDER BY pr.updated_at DESC`,
    [status]
  );
  return rows;
};

export const getManagerOverview = async () => {
  const { rows } = await query(`
    SELECT
      COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_count,
      COUNT(*) FILTER (WHERE status = 'approved')::int AS approved_count,
      COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected_count,
      COALESCE(SUM(total_amount) FILTER (WHERE status = 'pending'), 0)::float AS pending_value,
      COALESCE(SUM(total_amount) FILTER (WHERE status = 'approved'), 0)::float AS approved_value
    FROM purchase_requests
  `);

  const recentPending = (await listRequestsForApprovalStatus('pending')).slice(0, 5);
  const stats = rows[0];

  return {
    stats: {
      pendingCount: stats.pending_count,
      approvedCount: stats.approved_count,
      rejectedCount: stats.rejected_count,
      pendingValue: stats.pending_value,
      approvedValue: stats.approved_value,
    },
    recentPending,
  };
};

export const getApprovalDetails = async (requestId) => {
  const request = await findRequestById(requestId);
  if (!request) return null;

  const { rows: history } = await query(
    `SELECT
       a.id,
       a.decision,
       a.comments,
       a.created_at AS "createdAt",
       u.name AS "approverName",
       u.email AS "approverEmail",
       u.role AS "approverRole"
     FROM approvals a
     LEFT JOIN users u ON u.id = a.approver_id
     WHERE a.request_id = $1
     ORDER BY a.created_at DESC`,
    [requestId]
  );

  return {
    ...request,
    approvalHistory: history,
  };
};

export const decideRequest = async ({
  requestId,
  approverId,
  decision,
  comments = '',
}) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `UPDATE purchase_requests
       SET status = $1,
           updated_at = NOW()
       WHERE id = $2
         AND status = 'pending'
       RETURNING id`,
      [decision, requestId]
    );

    if (!rows[0]) {
      await client.query('ROLLBACK');
      return null;
    }

    await client.query(
      `INSERT INTO approvals (request_id, approver_id, decision, comments)
       VALUES ($1, $2, $3, $4)`,
      [requestId, approverId, decision, comments]
    );

    await client.query('COMMIT');
    return getApprovalDetails(requestId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
