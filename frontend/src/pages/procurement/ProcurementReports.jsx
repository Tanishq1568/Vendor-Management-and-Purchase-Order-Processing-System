import { useEffect, useState } from 'react';
import { getProcurementReports } from '../../services/reportService';

const ProcurementReports = () => {
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadReports = async () => {
      try {
        const data = await getProcurementReports();
        setReport(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadReports();
  }, []);

  const exportVendorCsv = () => {
    if (!report?.byVendor?.length) return;
    const rows = [
      ['Vendor', 'Category', 'Orders', 'Total Spend'],
      ...report.byVendor.map((item) => [
        `"${item.vendorName}"`,
        `"${item.category}"`,
        item.orderCount,
        item.totalSpend,
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], {
      type: 'text/csv',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'procurement-vendor-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const summary = report?.summary;
  const byVendor = report?.byVendor || [];
  const byStatus = report?.byStatus || [];
  const byDepartment = report?.byDepartment || [];

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">Procurement Reports</h1>
          <p className="portal-page-subtitle">
            Spend analytics across vendors, departments, and purchase order statuses.
          </p>
        </div>
        <button
          type="button"
          className="portal-btn-outline"
          disabled={!byVendor.length}
          onClick={exportVendorCsv}
        >
          Export Vendor CSV
        </button>
      </div>

      {error && (
        <div className="auth-message auth-message--error" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="portal-card">
          <p className="portal-card-subtitle">Generating reports...</p>
        </div>
      ) : (
        <>
          <div className="portal-stats-grid">
            <div className="portal-stat-card">
              <p className="portal-stat-label">Total POs</p>
              <p className="portal-stat-value">{summary?.totalOrders ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Delivered Orders</p>
              <p className="portal-stat-value">{summary?.deliveredOrders ?? 0}</p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Total Spend</p>
              <p className="portal-stat-value">
                ${Number(summary?.totalSpend ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="portal-stat-card">
              <p className="portal-stat-label">Avg Order Value</p>
              <p className="portal-stat-value">
                ${Number(summary?.averageOrderValue ?? 0).toLocaleString()}
              </p>
            </div>
          </div>

          <section className="portal-card">
            <div className="portal-card-header">
              <h2 className="portal-card-title">Spend by Vendor</h2>
            </div>
            {byVendor.length === 0 ? (
              <p className="portal-card-subtitle">No vendor data available.</p>
            ) : (
              <div className="portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>Vendor</th>
                      <th>Category</th>
                      <th>Orders</th>
                      <th>Total Spend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byVendor.map((row) => (
                      <tr key={row.id}>
                        <td>{row.vendorName}</td>
                        <td>{row.category}</td>
                        <td>{row.orderCount}</td>
                        <td>${Number(row.totalSpend).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="portal-card">
            <div className="portal-card-header">
              <h2 className="portal-card-title">Spend by Department</h2>
            </div>
            {byDepartment.length === 0 ? (
              <p className="portal-card-subtitle">No order data available.</p>
            ) : (
              <div className="portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Orders</th>
                      <th>Total Spend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byDepartment.map((row) => (
                      <tr key={row.departmentName}>
                        <td>{row.departmentName}</td>
                        <td>{row.orderCount}</td>
                        <td>${Number(row.totalSpend).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="portal-card">
            <div className="portal-card-header">
              <h2 className="portal-card-title">Orders by Status</h2>
            </div>
            {byStatus.length === 0 ? (
              <p className="portal-card-subtitle">No purchase orders yet.</p>
            ) : (
              <div className="portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Count</th>
                      <th>Total Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byStatus.map((row) => (
                      <tr key={row.status}>
                        <td>
                          <span className={`portal-badge portal-badge--${row.status}`}>
                            {row.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td>{row.count}</td>
                        <td>${Number(row.amount).toLocaleString()}</td>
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

export default ProcurementReports;
