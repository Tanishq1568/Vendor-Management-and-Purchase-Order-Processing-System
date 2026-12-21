import { useState } from 'react';

const ApprovalActions = ({ onDecide, isSubmitting }) => {
  const [comments, setComments] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleAction = (decision) => {
    if (decision === 'rejected' && !comments.trim()) {
      setValidationError('Please enter a reason before rejecting this request.');
      return;
    }
    setValidationError('');
    onDecide(decision, comments.trim());
  };

  return (
    <div style={{ marginTop: 22 }}>
      <h2 className="portal-card-title" style={{ marginBottom: 8 }}>
        Manager Decision
      </h2>

      {validationError && (
        <div className="auth-message auth-message--error" role="alert">
          {validationError}
        </div>
      )}

      <div className="auth-field">
        <label className="auth-label" htmlFor="approval-comments">
          Approval Notes / Rejection Reason
        </label>
        <textarea
          id="approval-comments"
          className="auth-input"
          rows="3"
          placeholder="Add notes for the requester (required if rejecting)..."
          value={comments}
          onChange={(e) => setComments(e.target.value)}
        />
      </div>

      <div className="portal-actions">
        <button
          type="button"
          className="portal-btn-danger"
          disabled={isSubmitting}
          onClick={() => handleAction('rejected')}
          style={{ padding: '10px 18px', fontSize: 14 }}
        >
          {isSubmitting ? 'Processing...' : 'Reject Request'}
        </button>
        <button
          type="button"
          className="portal-btn-primary"
          disabled={isSubmitting}
          onClick={() => handleAction('approved')}
        >
          {isSubmitting ? 'Processing...' : 'Approve Request'}
        </button>
      </div>
    </div>
  );
};

export default ApprovalActions;
