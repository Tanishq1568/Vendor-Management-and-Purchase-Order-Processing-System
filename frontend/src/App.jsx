import { useEffect, useState } from 'react';
import { getMe } from './services/authService';
import AppRoutes from './routes/AppRoutes';
import './pages/auth/auth.css';

const App = () => {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() =>
    Boolean(localStorage.getItem('token') || sessionStorage.getItem('token'))
  );

  useEffect(() => {
    const token =
      localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) return;

    const loadUser = async () => {
      try {
        const data = await getMe();
        setUser(data.user);
      } catch {
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
      } finally {
        setCheckingSession(false);
      }
    };

    loadUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    setUser(null);
  };

  if (checkingSession) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo-badge" aria-label="VMS Logo">
              VMS
            </div>
            <p className="auth-brand">Vendor Management System</p>
            <p className="auth-subtitle">Checking session...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AppRoutes
      user={user}
      onLoginSuccess={(loggedInUser) => setUser(loggedInUser)}
      onLogout={handleLogout}
      onUserUpdated={(updatedUser) => setUser(updatedUser)}
    />
  );
};

export default App;
