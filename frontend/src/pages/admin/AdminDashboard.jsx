import { useEffect, useState } from 'react';
import { getAdminOverview } from '../../services/adminService';

const AdminDashboard = ({ onNavigate }) => {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const data = await getAdminOverview();
        setOverview(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadOverview();
  }, []);

  const stats = overview?.stats;
  const recentRequests = overview?.recentRequests || [];

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Admin Dashboard</h1>
          <p className="portal-page-subtitle">
            Live overview of users, departments, vendors, and purchase requests.
          </p>
        </div>
        <button
          type="button"
          className="portal-btn-primary"
          onClick={() => onNavigate('users')}
        >
          Manage Users
        </button>
      </div>

      {error && (
        <div className="auth-message auth-message--error" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="portal-card">
          <p className="portal-card-subtitle">Loading overview...</p>
        </div>
      ) : (
        <>
          <div className="portal-stats-grid">
            <div className="portal-stat-card">
              <p className="portal-stat-label">Total Users</p>
              <p className="portal-stat-value">{stats?.totalUsers ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Departments</p>
              <p className="portal-stat-value">{stats?.totalDepartments ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Active Vendors</p>
              <p className="portal-stat-value">
                {stats?.activeVendors ?? 0} / {stats?.totalVendors ?? 0}
              </p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Pending Requests</p>
              <p className="portal-stat-value">{stats?.pendingRequests ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Total Request Value</p>
              <p className="portal-stat-value">
                ${Number(stats?.totalRequestValue ?? 0).toLocaleString()}
              </p>
            </div>
          </div>

          <section className="portal-card">
            <div className="portal-card-header">
              <div>
                <h2 className="portal-card-title">Recent Purchase Requests</h2>
                <p className="portal-card-subtitle">
                  Latest submissions across departments in Neon DB.
                </p>
              </div>
              <div className="portal-filter-bar">
                <button
                  type="button"
                  className="portal-btn-outline"
                  onClick={() => onNavigate('departments')}
                >
                  Departments
                </button>
                <button
                  type="button"
                  className="portal-btn-outline"
                  onClick={() => onNavigate('vendors')}
                >
                  Vendors
                </button>
              </div>
            </div>

            {recentRequests.length === 0 ? (
              <p className="portal-card-subtitle">No purchase requests submitted yet.</p>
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
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRequests.map((reqItem) => (
                      <tr key={reqItem.id}>
                        <td>{reqItem.requestNumber}</td>
                        <td>{reqItem.title}</td>
                        <td>{reqItem.requesterName || '-'}</td>
                        <td>{reqItem.departmentName || '-'}</td>
                        <td>${Number(reqItem.totalAmount).toLocaleString()}</td>
                        <td>
                          <span className={`portal-badge portal-badge--${reqItem.status}`}>
                            {reqItem.status}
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

export default AdminDashboard;
