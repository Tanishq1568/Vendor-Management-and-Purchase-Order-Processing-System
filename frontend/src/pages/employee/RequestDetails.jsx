import { useEffect, useState } from 'react';
import { cancelRequest, getRequestById } from '../../services/requestService';

const RequestDetails = ({ requestId, onBack }) => {
  const [request, setRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadDetails = async () => {
      if (!requestId) return;
      setIsLoading(true);
      try {
        const data = await getRequestById(requestId);
        setRequest(data.request);
      } catch (error) {
        setStatus({ type: 'error', text: error.message });
      } finally {
        setIsLoading(false);
      }
    };

    loadDetails();
  }, [requestId]);

  const handleCancel = async () => {
    setIsCancelling(true);
    setStatus(null);
    try {
      const data = await cancelRequest(request.id);
      setRequest(data.request);
      setStatus({ type: 'success', text: data.message });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">
            {request ? `${request.requestNumber} · ${request.title}` : 'Request Details'}
          </h1>
          <p className="portal-page-subtitle">
            Complete breakdown of items, status, and procurement details.
          </p>
        </div>
        <button type="button" className="portal-btn-outline" onClick={onBack}>
          Back to My Requests
        </button>
      </div>

      {status && (
        <div className={`auth-message auth-message--${status.type}`} role="alert">
          {status.text}
        </div>
      )}

      {isLoading ? (
        <div className="portal-card">
          <p className="portal-card-subtitle">Loading request details...</p>
        </div>
      ) : !request ? (
        <div className="portal-card">
          <p className="portal-card-subtitle">Request not found.</p>
        </div>
      ) : (
        <section className="portal-card">
          <div className="portal-card-header">
            <span className={`portal-badge portal-badge--${request.status}`}>
              {request.status}
            </span>

            {request.status === 'pending' && (
              <button
                type="button"
                className="portal-btn-danger"
                disabled={isCancelling}
                onClick={handleCancel}
              >
                {isCancelling ? 'Cancelling...' : 'Cancel Request'}
              </button>
            )}
          </div>

          <div className="portal-detail-grid">
            <div>
              <p className="portal-detail-label">Department</p>
              <p className="portal-detail-value">{request.departmentName || '-'}</p>
            </div>
            <div>
              <p className="portal-detail-label">Preferred Vendor</p>
              <p className="portal-detail-value">{request.vendorName || 'Any'}</p>
            </div>
            <div>
              <p className="portal-detail-label">Priority</p>
              <p className="portal-detail-value" style={{ textTransform: 'capitalize' }}>
                {request.priority}
              </p>
            </div>
            <div>
              <p className="portal-detail-label">Needed By</p>
              <p className="portal-detail-value">
                {request.neededBy
                  ? new Date(request.neededBy).toLocaleDateString()
                  : '-'}
              </p>
            </div>
            <div>
              <p className="portal-detail-label">Total Amount</p>
              <p className="portal-detail-value">
                ${Number(request.totalAmount).toLocaleString()}
              </p>
            </div>
          </div>

          {request.description && (
            <div style={{ marginBottom: 18 }}>
              <p className="portal-detail-label">Notes</p>
              <p className="portal-card-subtitle">{request.description}</p>
            </div>
          )}

          <h2 className="portal-card-title" style={{ marginBottom: 10 }}>
            Requested Items
          </h2>

          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {request.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.itemName}</td>
                    <td>{item.quantity}</td>
                    <td>${Number(item.unitPrice).toLocaleString()}</td>
                    <td>${Number(item.lineTotal).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
};

export default RequestDetails;
