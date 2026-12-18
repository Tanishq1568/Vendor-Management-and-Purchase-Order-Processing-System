import { useEffect, useState } from 'react';
import { getMySummary } from '../../services/requestService';

const EmployeeDashboard = ({ onNavigate, onSelectRequest }) => {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const data = await getMySummary();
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
  const recentRequests = summary?.recentRequests || [];

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Employee Dashboard</h1>
          <p className="portal-page-subtitle">
            Track your purchase requests and submit new requisitions.
          </p>
        </div>
        <button
          type="button"
          className="portal-btn-primary"
          onClick={() => onNavigate('create-request')}
        >
          + New Purchase Request
        </button>
      </div>

      {error && (
        <div className="auth-message auth-message--error" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="portal-card">
          <p className="portal-card-subtitle">Loading dashboard...</p>
        </div>
      ) : (
        <>
          <div className="portal-stats-grid">
            <div className="portal-stat-card">
              <p className="portal-stat-label">Total Requests</p>
              <p className="portal-stat-value">{stats?.totalRequests ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Pending</p>
              <p className="portal-stat-value">{stats?.pendingRequests ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Approved</p>
              <p className="portal-stat-value">{stats?.approvedRequests ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Rejected</p>
              <p className="portal-stat-value">{stats?.rejectedRequests ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Total Requested</p>
              <p className="portal-stat-value">
                ${Number(stats?.totalAmount ?? 0).toLocaleString()}
              </p>
            </div>
          </div>

          <section className="portal-card">
            <div className="portal-card-header">
              <div>
                <h2 className="portal-card-title">Recent Requests</h2>
                <p className="portal-card-subtitle">
                  Your most recent purchase requests in Neon DB.
                </p>
              </div>
              <button
                type="button"
                className="portal-btn-outline"
                onClick={() => onNavigate('my-requests')}
              >
                View All Requests
              </button>
            </div>

            {recentRequests.length === 0 ? (
              <p className="portal-card-subtitle">
                You haven&apos;t created any purchase requests yet.
              </p>
            ) : (
              <div className="portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>Request #</th>
                      <th>Title</th>
                      <th>Department</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRequests.map((item) => (
                      <tr key={item.id}>
                        <td>{item.requestNumber}</td>
                        <td>{item.title}</td>
                        <td>{item.departmentName || '-'}</td>
                        <td>${Number(item.totalAmount).toLocaleString()}</td>
                        <td>
                          <span className={`portal-badge portal-badge--${item.status}`}>
                            {item.status}
                          </span>
                        </td>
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
      )}
    </>
  );
};

export default EmployeeDashboard;
