import { useEffect, useState } from 'react';
import {
  getPurchaseOrders,
  updatePurchaseOrderStatus,
} from '../../services/purchaseOrderService';

const STATUS_FILTERS = ['all', 'draft', 'issued', 'in_transit', 'delivered', 'cancelled'];
const PO_STATUSES = ['draft', 'issued', 'in_transit', 'delivered', 'cancelled'];

const PurchaseOrders = ({ onNavigate }) => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadOrders = async () => {
      setIsLoading(true);
      try {
        const data = await getPurchaseOrders(statusFilter);
        setOrders(data.orders);
      } catch (err) {
        setStatus({ type: 'error', text: err.message });
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, [statusFilter]);

  const handleStatusChange = async (id, nextStatus) => {
    setStatus(null);
    try {
      const data = await updatePurchaseOrderStatus(id, nextStatus);
      setOrders((prev) =>
        prev.map((item) => (item.id === id ? data.order : item))
      );
      setStatus({ type: 'success', text: data.message });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    }
  };

  const filtered = orders.filter((item) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      item.poNumber.toLowerCase().includes(term) ||
      (item.vendorName || '').toLowerCase().includes(term) ||
      (item.requestNumber || '').toLowerCase().includes(term)
    );
  });

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Purchase Orders</h1>
          <p className="portal-page-subtitle">
            View, filter, and update purchase orders in Neon DB.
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

      {status && (
        <div className={`auth-message auth-message--${status.type}`} role="alert">
          {status.text}
        </div>
      )}

      <section className="portal-card">
        <div className="portal-card-header">
          <div className="portal-filter-bar">
            {STATUS_FILTERS.map((val) => (
              <button
                key={val}
                type="button"
                className={
                  statusFilter === val
                    ? 'portal-btn-primary'
                    : 'portal-btn-outline'
                }
                style={{ textTransform: 'capitalize' }}
                onClick={() => setStatusFilter(val)}
              >
                {val.replace('_', ' ')}
              </button>
            ))}
          </div>

          <input
            aria-label="Search purchase orders"
            className="auth-input"
            style={{ maxWidth: 240 }}
            type="text"
            placeholder="Search PO#, REQ#, or vendor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isLoading ? (
          <p className="portal-card-subtitle">Loading purchase orders...</p>
        ) : filtered.length === 0 ? (
          <p className="portal-card-subtitle">No purchase orders found.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>PO #</th>
                  <th>Source Request</th>
                  <th>Vendor</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Expected Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td>{order.poNumber}</td>
                    <td>{order.requestNumber || 'Direct PO'}</td>
                    <td>{order.vendorName || '-'}</td>
                    <td>{order.itemCount}</td>
                    <td>${Number(order.totalAmount).toLocaleString()}</td>
                    <td>
                      {order.expectedDeliveryDate
                        ? new Date(order.expectedDeliveryDate).toLocaleDateString()
                        : '-'}
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${order.poNumber}`}
                        className="auth-input"
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                      >
                        {PO_STATUSES.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
};

export default PurchaseOrders;
