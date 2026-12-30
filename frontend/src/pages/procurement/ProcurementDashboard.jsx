import { useEffect, useState } from 'react';
import { getProcurementSummary } from '../../services/purchaseOrderService';

const ProcurementDashboard = ({ onNavigate, onCreateFromRequest }) => {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const data = await getProcurementSummary();
        setOverview(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadSummary();
  }, []);

  const stats = overview?.stats;
  const approvedRequests = overview?.approvedRequests || [];
  const recentOrders = overview?.recentOrders || [];

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Procurement Dashboard</h1>
          <p className="portal-page-subtitle">
            Convert approved requests into purchase orders and track deliveries.
          </p>
        </div>
        <button
          type="button"
          className="portal-btn-primary"
          onClick={() => onNavigate('create-po')}
        >
          + Create Purchase Order
        </button>
      </div>

      {error && (
        <div className="auth-message auth-message--error" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="portal-card">
          <p className="portal-card-subtitle">Loading procurement dashboard...</p>
        </div>
      ) : (
        <>
          <div className="portal-stats-grid">
            <div className="portal-stat-card">
              <p className="portal-stat-label">Total POs</p>
              <p className="portal-stat-value">{stats?.totalOrders ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Active Orders</p>
              <p className="portal-stat-value">{stats?.activeOrders ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">In Transit</p>
              <p className="portal-stat-value">
                {stats?.inTransitDeliveries ?? 0}
              </p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Delivered</p>
              <p className="portal-stat-value">{stats?.deliveredOrders ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Total Spend</p>
              <p className="portal-stat-value">
                ${Number(stats?.totalSpend ?? 0).toLocaleString()}
              </p>
            </div>
          </div>

          <section className="portal-card">
            <div className="portal-card-header">
              <div>
                <h2 className="portal-card-title">
                  Approved Requests Ready for PO ({approvedRequests.length})
                </h2>
                <p className="portal-card-subtitle">
                  Manager-approved requests awaiting purchase order creation.
                </p>
              </div>
              <button
                type="button"
                className="portal-btn-outline"
                onClick={() => onNavigate('vendors')}
              >
                View Vendors ({stats?.activeVendors ?? 0} active)
              </button>
            </div>

            {approvedRequests.length === 0 ? (
              <p className="portal-card-subtitle">
                All approved requests already have purchase orders.
              </p>
            ) : (
              <div className="portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>Request #</th>
                      <th>Title</th>
                      <th>Requester</th>
                      <th>Department</th>
                      <th>Amount</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedRequests.map((reqItem) => (
                      <tr key={reqItem.id}>
                        <td>{reqItem.requestNumber}</td>
                        <td>{reqItem.title}</td>
                        <td>{reqItem.requesterName || '-'}</td>
                        <td>{reqItem.departmentName || '-'}</td>
                        <td>${Number(reqItem.totalAmount).toLocaleString()}</td>
                        <td>
                          <button
                            type="button"
                            className="portal-btn-primary"
                            style={{ padding: '6px 12px', fontSize: 12 }}
                            onClick={() => onCreateFromRequest(reqItem)}
                          >
                            Create PO
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="portal-card">
            <div className="portal-card-header">
              <div>
                <h2 className="portal-card-title">Recent Purchase Orders</h2>
              </div>
              <div className="portal-filter-bar">
                <button
                  type="button"
                  className="portal-btn-outline"
                  onClick={() => onNavigate('orders')}
                >
                  All Orders
                </button>
                <button
                  type="button"
                  className="portal-btn-outline"
                  onClick={() => onNavigate('deliveries')}
                >
                  Delivery Tracking
                </button>
              </div>
            </div>

            {recentOrders.length === 0 ? (
              <p className="portal-card-subtitle">No purchase orders created yet.</p>
            ) : (
              <div className="portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>PO #</th>
                      <th>Vendor</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>PO Status</th>
                      <th>Delivery</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td>{order.poNumber}</td>
                        <td>{order.vendorName || '-'}</td>
                        <td>{order.itemCount}</td>
                        <td>${Number(order.totalAmount).toLocaleString()}</td>
                        <td>
                          <span className={`portal-badge portal-badge--${order.status}`}>
                            {order.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`portal-badge portal-badge--${
                              order.deliveryStatus || 'processing'
                            }`}
                          >
                            {(order.deliveryStatus || 'processing').replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
};

export default ProcurementDashboard;
