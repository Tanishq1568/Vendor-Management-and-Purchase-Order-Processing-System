import { useEffect, useState } from 'react';
import { getManagerSummary } from '../../services/approvalService';

const ManagerDashboard = ({ onNavigate, onSelectRequest }) => {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const data = await getManagerSummary();
        setSummary(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadSummary();
  }, []);

  const stats = summary?.stats;
  const recentPending = summary?.recentPending || [];

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Manager Dashboard</h1>
          <p className="portal-page-subtitle">
            Review pending purchase requests and monitor team approvals.
          </p>
        </div>
        <button
          type="button"
          className="portal-btn-primary"
          onClick={() => onNavigate('pending')}
        >
          Review Pending ({stats?.pendingCount ?? 0})
        </button>
      </div>

      {error && (
        <div className="auth-message auth-message--error" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="portal-card">
          <p className="portal-card-subtitle">Loading manager dashboard...</p>
        </div>
      ) : (
        <>
          <div className="portal-stats-grid">
            <div className="portal-stat-card">
              <p className="portal-stat-label">Pending Approvals</p>
              <p className="portal-stat-value">{stats?.pendingCount ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Approved Requests</p>
              <p className="portal-stat-value">{stats?.approvedCount ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Rejected Requests</p>
              <p className="portal-stat-value">{stats?.rejectedCount ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Pending Value</p>
              <p className="portal-stat-value">
                ${Number(stats?.pendingValue ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Approved Value</p>
              <p className="portal-stat-value">
                ${Number(stats?.approvedValue ?? 0).toLocaleString()}
              </p>
            </div>
          </div>

          <section className="portal-card">
            <div className="portal-card-header">
              <div>
                <h2 className="portal-card-title">Pending Queue</h2>
                <p className="portal-card-subtitle">
                  Latest purchase requests awaiting your decision.
                </p>
              </div>
              <div className="portal-filter-bar">
                <button
                  type="button"
                  className="portal-btn-outline"
                  onClick={() => onNavigate('approved')}
                >
                  Approved
                </button>
                <button
                  type="button"
                  className="portal-btn-outline"
                  onClick={() => onNavigate('rejected')}
                >
                  Rejected
                </button>
              </div>
            </div>

            {recentPending.length === 0 ? (
              <p className="portal-card-subtitle">
                No pending requests right now.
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
                      <th>Priority</th>
                      <th>Amount</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPending.map((item) => (
                      <tr key={item.id}>
                        <td>{item.requestNumber}</td>
                        <td>{item.title}</td>
                        <td>{item.requesterName || '-'}</td>
                        <td>{item.departmentName || '-'}</td>
                        <td style={{ textTransform: 'capitalize' }}>
                          {item.priority}
                        </td>
                        <td>${Number(item.totalAmount).toLocaleString()}</td>
                        <td>
                          <button
                            type="button"
                            className="portal-btn-primary"
                            style={{ padding: '6px 12px', fontSize: 12 }}
                            onClick={() => onSelectRequest(item.id)}
                          >
                            Review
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
      )}
    </>
  );
};

export default ManagerDashboard;
