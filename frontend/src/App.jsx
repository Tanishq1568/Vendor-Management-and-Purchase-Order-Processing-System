import { useEffect, useState } from 'react';
import Landing from './pages/landing/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import Users from './pages/admin/Users';
import { getMe } from './services/authService';
import './pages/auth/auth.css';

const App = () => {
  const [page, setPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() =>
    Boolean(localStorage.getItem('token'))
  );

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const loadUser = async () => {
      try {
        const data = await getMe();
        setUser(data.user);
      } catch {
        localStorage.removeItem('token');
      } finally {
        setCheckingSession(false);
      }
    };

    loadUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setPage('landing');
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

  if (user) {
    if (user.role === 'admin') {
      return <Users currentUser={user} onLogout={handleLogout} />;
    }

    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo-badge" aria-label="VMS Logo">
              VMS
            </div>
            <p className="auth-brand">Vendor Management System</p>
            <h1 className="auth-title">Welcome, {user.name}</h1>
            <p className="auth-subtitle">You are signed in and connected to Neon DB.</p>
          </div>

          <div className="auth-user-info">
            <div>
              <strong>Email:</strong> {user.email}
            </div>
            <div>
              <strong>Role:</strong> {user.role}
            </div>
          </div>

          <button type="button" className="auth-submit-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (page === 'landing') {
    return <Landing onLoginClick={() => setPage('login')} />;
  }

  if (page === 'register') {
    return (
      <Register
        onBackToLogin={() => setPage('login')}
        onRegisterSuccess={(newUser) => setUser(newUser)}
      />
    );
  }

  if (page === 'forgot-password') {
    return <ForgotPassword onBackToLogin={() => setPage('login')} />;
  }

  return (
    <Login
      onForgotPassword={() => setPage('forgot-password')}
      onCreateAccount={() => setPage('register')}
      onBackToPortal={() => setPage('landing')}
      onLoginSuccess={(loggedInUser) => setUser(loggedInUser)}
    />
  );
};

export default App;
