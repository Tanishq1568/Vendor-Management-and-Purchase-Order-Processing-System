import { useEffect, useState } from 'react';
import {
  getDeliveries,
  updateDeliveryTracking,
} from '../../services/purchaseOrderService';

const DELIVERY_STATUSES = [
  'processing',
  'dispatched',
  'in_transit',
  'delivered',
  'delayed',
];

const DeliveryTracking = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [edits, setEdits] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [savingOrderId, setSavingOrderId] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadDeliveries = async () => {
      try {
        const data = await getDeliveries();
        setDeliveries(data.deliveries);
        const initialEdits = {};
        for (const item of data.deliveries) {
          initialEdits[item.purchaseOrderId] = {
            trackingNumber: item.trackingNumber || '',
            carrier: item.carrier || '',
            deliveryStatus: item.deliveryStatus || 'processing',
            notes: item.notes || '',
          };
        }
        setEdits(initialEdits);
      } catch (err) {
        setStatus({ type: 'error', text: err.message });
      } finally {
        setIsLoading(false);
      }
    };

    loadDeliveries();
  }, []);

  const handleEditChange = (purchaseOrderId, field, value) => {
    setEdits((prev) => ({
      ...prev,
      [purchaseOrderId]: {
        ...prev[purchaseOrderId],
        [field]: value,
      },
    }));
  };

  const handleSave = async (purchaseOrderId) => {
    setSavingOrderId(purchaseOrderId);
    setStatus(null);
    try {
      const data = await updateDeliveryTracking(
        purchaseOrderId,
        edits[purchaseOrderId]
      );
      setDeliveries((prev) =>
        prev.map((item) =>
          item.purchaseOrderId === purchaseOrderId ? data.delivery : item
        )
      );
      setStatus({ type: 'success', text: data.message });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSavingOrderId(null);
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Delivery Tracking</h1>
          <p className="portal-page-subtitle">
            Update shipment carriers, tracking numbers, and delivery statuses.
          </p>
        </div>
      </div>

      {status && (
        <div className={`auth-message auth-message--${status.type}`} role="alert">
          {status.text}
        </div>
      )}

      <section className="portal-card">
        {isLoading ? (
          <p className="portal-card-subtitle">Loading deliveries...</p>
        ) : deliveries.length === 0 ? (
          <p className="portal-card-subtitle">
            No purchase order deliveries to track yet.
          </p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>PO #</th>
                  <th>Vendor</th>
                  <th>Carrier</th>
                  <th>Tracking #</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.map((item) => {
                  const rowEdit = edits[item.purchaseOrderId] || {};
                  return (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.poNumber}</strong>
                      </td>
                      <td>{item.vendorName || '-'}</td>
                      <td>
                        <input
                          aria-label={`Carrier for ${item.poNumber}`}
                          className="auth-input"
                          type="text"
                          placeholder="FedEx / DHL"
                          value={rowEdit.carrier || ''}
                          onChange={(e) =>
                            handleEditChange(
                              item.purchaseOrderId,
                              'carrier',
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          aria-label={`Tracking for ${item.poNumber}`}
                          className="auth-input"
                          type="text"
                          placeholder="TRK-0001"
                          value={rowEdit.trackingNumber || ''}
                          onChange={(e) =>
                            handleEditChange(
                              item.purchaseOrderId,
                              'trackingNumber',
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td>
                        <select
                          aria-label={`Delivery status for ${item.poNumber}`}
                          className="auth-input"
                          value={rowEdit.deliveryStatus || 'processing'}
                          onChange={(e) =>
                            handleEditChange(
                              item.purchaseOrderId,
                              'deliveryStatus',
                              e.target.value
                            )
                          }
                        >
                          {DELIVERY_STATUSES.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt.replace('_', ' ')}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          aria-label={`Notes for ${item.poNumber}`}
                          className="auth-input"
                          type="text"
                          placeholder="Delivery note..."
                          value={rowEdit.notes || ''}
                          onChange={(e) =>
                            handleEditChange(
                              item.purchaseOrderId,
                              'notes',
                              e.target.value
                            )
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="portal-btn-primary"
                          style={{ padding: '7px 12px', fontSize: 12 }}
                          disabled={savingOrderId === item.purchaseOrderId}
                          onClick={() => handleSave(item.purchaseOrderId)}
                        >
                          {savingOrderId === item.purchaseOrderId
                            ? 'Saving...'
                            : 'Save'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
};

export default DeliveryTracking;
