import { useEffect, useState } from 'react';
import { getMyRequests } from '../../services/requestService';

const STATUS_FILTERS = ['all', 'pending', 'approved', 'rejected', 'cancelled'];

const MyRequests = ({ onNavigate, onSelectRequest }) => {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const data = await getMyRequests();
        setRequests(data.requests);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadRequests();
  }, []);

  const filteredRequests = requests.filter((item) => {
    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      item.title.toLowerCase().includes(term) ||
      item.requestNumber.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">My Purchase Requests</h1>
          <p className="portal-page-subtitle">
            View and track all purchase requests you have submitted.
          </p>
        </div>
        <button
          type="button"
          className="portal-btn-primary"
          onClick={() => onNavigate('create-request')}
        >
          + Create Request
        </button>
      </div>

      {error && (
        <div className="auth-message auth-message--error" role="alert">
          {error}
        </div>
      )}

      <section className="portal-card">
        <div className="portal-card-header">
          <div className="portal-filter-bar">
            {STATUS_FILTERS.map((filterValue) => (
              <button
                key={filterValue}
                type="button"
                className={
                  statusFilter === filterValue
                    ? 'portal-btn-primary'
                    : 'portal-btn-outline'
                }
                style={{ textTransform: 'capitalize' }}
                onClick={() => setStatusFilter(filterValue)}
              >
                {filterValue}
              </button>
            ))}
          </div>

          <input
            aria-label="Search requests"
            className="auth-input"
            style={{ maxWidth: 240 }}
            type="text"
            placeholder="Search REQ# or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isLoading ? (
          <p className="portal-card-subtitle">Loading your requests...</p>
        ) : filteredRequests.length === 0 ? (
          <p className="portal-card-subtitle">No matching purchase requests found.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Request #</th>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Priority</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((item) => (
                  <tr key={item.id}>
                    <td>{item.requestNumber}</td>
                    <td>{item.title}</td>
                    <td>{item.departmentName || '-'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{item.priority}</td>
                    <td>{item.itemCount}</td>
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
                        View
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

export default MyRequests;
