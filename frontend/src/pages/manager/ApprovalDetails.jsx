import { useEffect, useState } from 'react';
import {
  decideApproval,
  getApprovalDetails,
} from '../../services/approvalService';
import ApprovalActions from '../../components/approvals/ApprovalActions';
import ApprovalHistory from '../../components/approvals/ApprovalHistory';

const ApprovalDetails = ({ requestId, onBack }) => {
  const [request, setRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadDetails = async () => {
      if (!requestId) return;
      setIsLoading(true);
      try {
        const data = await getApprovalDetails(requestId);
        setRequest(data.request);
      } catch (err) {
        setStatus({ type: 'error', text: err.message });
      } finally {
        setIsLoading(false);
      }
    };

    loadDetails();
  }, [requestId]);

  const handleDecision = async (decision, comments) => {
    setIsSubmitting(true);
    setStatus(null);
    try {
      const data = await decideApproval(request.id, { decision, comments });
      setRequest(data.request);
      setStatus({ type: 'success', text: data.message });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">
            {request
              ? `${request.requestNumber} · ${request.title}`
              : 'Approval Details'}
          </h1>
          <p className="portal-page-subtitle">
            Review items, requester info, and approval audit history.
          </p>
        </div>
        <button type="button" className="portal-btn-outline" onClick={onBack}>
          Back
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
          <p className="portal-card-subtitle">Purchase request not found.</p>
        </div>
      ) : (
        <section className="portal-card">
          <div className="portal-card-header">
            <span className={`portal-badge portal-badge--${request.status}`}>
              {request.status}
            </span>
          </div>

          <div className="portal-detail-grid">
            <div>
              <p className="portal-detail-label">Requester</p>
              <p className="portal-detail-value">
                {request.requesterName || '-'}
              </p>
            </div>
            <div>
              <p className="portal-detail-label">Requester Email</p>
              <p className="portal-detail-value">
                {request.requesterEmail || '-'}
              </p>
            </div>
            <div>
              <p className="portal-detail-label">Department</p>
              <p className="portal-detail-value">
                {request.departmentName || '-'}
              </p>
            </div>
            <div>
              <p className="portal-detail-label">Preferred Vendor</p>
              <p className="portal-detail-value">{request.vendorName || 'Any'}</p>
            </div>
            <div>
              <p className="portal-detail-label">Priority</p>
              <p
                className="portal-detail-value"
                style={{ textTransform: 'capitalize' }}
              >
                {request.priority}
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
              <p className="portal-detail-label">Notes / Justification</p>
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

          {request.status === 'pending' && (
            <ApprovalActions
              onDecide={handleDecision}
              isSubmitting={isSubmitting}
            />
          )}

          <ApprovalHistory history={request.approvalHistory} />
        </section>
      )}
    </>
  );
};

export default ApprovalDetails;
