import { useEffect, useState } from 'react';
import { getApprovalsByStatus } from '../../services/approvalService';

const ApprovedRequests = ({ onSelectRequest }) => {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadApproved = async () => {
      try {
        const data = await getApprovalsByStatus('approved');
        setRequests(data.requests);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadApproved();
  }, []);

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
          <h1 className="portal-page-title">Approved Requests</h1>
          <p className="portal-page-subtitle">
            Purchase requests approved and logged in Neon DB.
          </p>
        </div>
      </div>

      {error && (
        <div className="auth-message auth-message--error" role="alert">
          {error}
        </div>
      )}

      <section className="portal-card">
        <div className="portal-card-header">
          <h2 className="portal-card-title">Approved ({filtered.length})</h2>
          <input
            aria-label="Search approved requests"
            className="auth-input"
            style={{ maxWidth: 260 }}
            type="text"
            placeholder="Search REQ#, title, or requester..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isLoading ? (
          <p className="portal-card-subtitle">Loading approved requests...</p>
        ) : filtered.length === 0 ? (
          <p className="portal-card-subtitle">No approved requests found.</p>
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
                  <th>Approved By</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>{item.requestNumber}</td>
                    <td>{item.title}</td>
                    <td>{item.requesterName || '-'}</td>
                    <td>{item.departmentName || '-'}</td>
                    <td>${Number(item.totalAmount).toLocaleString()}</td>
                    <td>{item.approverName || '-'}</td>
                    <td>{item.decisionComments || '-'}</td>
                    <td>
                      <button
                        type="button"
                        className="portal-btn-outline"
                        onClick={() => onSelectRequest(item.id)}
                      >
                        Details
                      </button>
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

export default ApprovedRequests;
