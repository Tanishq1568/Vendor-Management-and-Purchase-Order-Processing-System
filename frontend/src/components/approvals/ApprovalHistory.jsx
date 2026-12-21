const ApprovalHistory = ({ history = [] }) => (
  <div style={{ marginTop: 22 }}>
    <h2 className="portal-card-title" style={{ marginBottom: 10 }}>
      Approval History
    </h2>

    {history.length === 0 ? (
      <p className="portal-card-subtitle">No approval actions recorded yet.</p>
    ) : (
      <div className="portal-table-wrap">
        <table className="portal-table">
          <thead>
            <tr>
              <th>Decision</th>
              <th>Reviewer</th>
              <th>Comments</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {history.map(({ id, decision, approverName, approverRole, comments, createdAt }) => (
              <tr key={id}>
                <td>
                  <span className={`portal-badge portal-badge--${decision}`}>
                    {decision}
                  </span>
                </td>
                <td>
                  {approverName || '-'} {approverRole ? `(${approverRole})` : ''}
                </td>
                <td>{comments || '-'}</td>
                <td>{createdAt ? new Date(createdAt).toLocaleString() : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

export default ApprovalHistory;
