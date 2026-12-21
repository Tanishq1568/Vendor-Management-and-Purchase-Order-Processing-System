import { useEffect, useState } from 'react';
import {
  decideApproval,
  getApprovalsByStatus,
} from '../../services/approvalService';

const PendingApprovals = ({ onSelectRequest }) => {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const loadPending = async () => {
      try {
        const data = await getApprovalsByStatus('pending');
        setRequests(data.requests);
      } catch (err) {
        setStatus({ type: 'error', text: err.message });
      } finally {
        setIsLoading(false);
      }
    };

    loadPending();
  }, []);

  const handleQuickApprove = async (id, requestNumber) => {
    setBusyId(id);
    setStatus(null);
    try {
      await decideApproval(id, {
        decision: 'approved',
        comments: 'Approved by manager.',
      });
      setRequests((prev) => prev.filter((item) => item.id !== id));
      setStatus({
        type: 'success',
        text: `${requestNumber} approved successfully.`,
      });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const filtered = requests.filter((item) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      item.title.toLowerCase().includes(term) ||
      item.requestNumber.toLowerCase().includes(term) ||
      (item.requesterName || '').toLowerCase().includes(term)
    );
  });

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Pending Approvals</h1>
          <p className="portal-page-subtitle">
            Approve or open full details to review or reject requests.
          </p>
        </div>
      </div>

      {status && (
        <div className={`auth-message auth-message--${status.type}`} role="alert">
          {status.text}
        </div>
      )}

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <h2 className="portal-card-title">
              Awaiting Decision ({filtered.length})
            </h2>
          </div>
          <input
            aria-label="Search pending requests"
            className="auth-input"
            style={{ maxWidth: 260 }}
            type="text"
            placeholder="Search REQ#, title, or requester..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isLoading ? (
          <p className="portal-card-subtitle">Loading pending approvals...</p>
        ) : filtered.length === 0 ? (
          <p className="portal-card-subtitle">No pending requests found.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Request #</th>
                  <th>Title</th>
                  <th>Requester</th>
                  <th>Department</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>{item.requestNumber}</td>
                    <td>{item.title}</td>
                    <td>{item.requesterName || '-'}</td>
                    <td>{item.departmentName || '-'}</td>
                    <td>{item.itemCount}</td>
                    <td>${Number(item.totalAmount).toLocaleString()}</td>
                    <td>
                      <div className="portal-filter-bar">
                        <button
                          type="button"
                          className="portal-btn-outline"
                          onClick={() => onSelectRequest(item.id)}
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          className="portal-btn-primary"
                          style={{ padding: '7px 12px', fontSize: 12 }}
                          disabled={busyId === item.id}
                          onClick={() =>
                            handleQuickApprove(item.id, item.requestNumber)
                          }
                        >
                          {busyId === item.id ? 'Approving...' : 'Approve'}
                        </button>
                      </div>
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

export default PendingApprovals;
