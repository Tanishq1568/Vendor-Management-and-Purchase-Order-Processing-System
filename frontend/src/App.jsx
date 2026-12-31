import { useEffect, useState } from 'react';
import { getMe } from './services/authService';
import AppRoutes from './routes/AppRoutes';
import './pages/auth/auth.css';

const getStoredUser = () => {
  const token =
    localStorage.getItem('token') || sessionStorage.getItem('token');
  if (!token) return null;

  try {
    const rawUser = localStorage.getItem('user');
    return rawUser ? JSON.parse(rawUser) : null;
  } catch {
    return null;
  }
};

const clearStoredSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  sessionStorage.removeItem('token');
};

const App = () => {
  const [user, setUser] = useState(getStoredUser);
  const [checkingSession, setCheckingSession] = useState(() => {
    const token =
      localStorage.getItem('token') || sessionStorage.getItem('token');
    return Boolean(token) && !getStoredUser();
  });

  useEffect(() => {
    const token =
      localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) return;

    if (sessionStorage.getItem('token') && !localStorage.getItem('token')) {
      localStorage.setItem('token', token);
      sessionStorage.removeItem('token');
    }

    const loadUser = async () => {
      try {
        const data = await getMe();
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
      } catch (error) {
        if (error?.status === 401) {
          clearStoredSession();
          setUser(null);
        }
      } finally {
        setCheckingSession(false);
      }
    };

    loadUser();
  }, []);

  const handleLoginSuccess = (loggedInUser) => {
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const handleUserUpdated = (updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const handleLogout = () => {
    clearStoredSession();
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
      onLoginSuccess={handleLoginSuccess}
      onLogout={handleLogout}
      onUserUpdated={handleUserUpdated}
    />
  );
};

export default App;
