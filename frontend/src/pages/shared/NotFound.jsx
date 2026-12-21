import '../auth/auth.css';

const NotFound = ({ onBack }) => (
  <div className="auth-page">
    <div className="auth-card">
      <div className="auth-header">
        <div className="auth-logo-badge" aria-label="VMS Logo">
          404
        </div>
        <p className="auth-brand">Vendor Management System</p>
        <h1 className="auth-title">Page Not Found</h1>
        <p className="auth-subtitle">
          The page you are looking for does not exist or could not be loaded.
        </p>
      </div>

      {onBack && (
        <button type="button" className="auth-submit-btn" onClick={onBack}>
          Back to Home
        </button>
      )}
    </div>
  </div>
);

export default NotFound;
