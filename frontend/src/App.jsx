import { useEffect, useState } from 'react';
import Landing from './pages/landing/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import DashboardLayout from './components/layout/DashboardLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import Users from './pages/admin/Users';
import Departments from './pages/admin/Departments';
import VendorManagement from './pages/admin/VendorManagement';
import RolesPermissions from './pages/admin/RolesPermissions';
import SystemSettings from './pages/admin/SystemSettings';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import CreateRequest from './pages/employee/CreateRequest';
import MyRequests from './pages/employee/MyRequests';
import RequestDetails from './pages/employee/RequestDetails';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import PendingApprovals from './pages/manager/PendingApprovals';
import ApprovedRequests from './pages/manager/ApprovedRequests';
import RejectedRequests from './pages/manager/RejectedRequests';
import ApprovalDetails from './pages/manager/ApprovalDetails';
import Profile from './pages/shared/Profile';
import NotFound from './pages/shared/NotFound';
import { getMe } from './services/authService';
import './pages/auth/auth.css';

const ADMIN_NAV = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'users', label: 'Users' },
  { key: 'departments', label: 'Departments' },
  { key: 'vendors', label: 'Vendor Management' },
  { key: 'roles', label: 'Roles & Permissions' },
  { key: 'settings', label: 'System Settings' },
];

const MANAGER_NAV = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'pending', label: 'Pending Approvals' },
  { key: 'approved', label: 'Approved Requests' },
  { key: 'rejected', label: 'Rejected Requests' },
];

const EMPLOYEE_NAV = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'create-request', label: 'Create Request' },
  { key: 'my-requests', label: 'My Requests' },
];

const App = () => {
  const [page, setPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [adminView, setAdminView] = useState('dashboard');
  const [managerView, setManagerView] = useState('dashboard');
  const [managerReturnView, setManagerReturnView] = useState('pending');
  const [selectedApprovalId, setSelectedApprovalId] = useState(null);
  const [employeeView, setEmployeeView] = useState('dashboard');
  const [selectedRequestId, setSelectedRequestId] = useState(null);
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
    setAdminView('dashboard');
    setManagerView('dashboard');
    setManagerReturnView('pending');
    setSelectedApprovalId(null);
    setEmployeeView('dashboard');
    setSelectedRequestId(null);
    setPage('landing');
  };

  const handleOpenRequestDetails = (requestId) => {
    setSelectedRequestId(requestId);
    setEmployeeView('request-details');
  };

  const handleOpenApprovalDetails = (requestId, fromView = managerView) => {
    setManagerReturnView(fromView === 'details' ? managerReturnView : fromView);
    setSelectedApprovalId(requestId);
    setManagerView('details');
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
      const renderAdminPage = () => {
        switch (adminView) {
          case 'dashboard':
            return <AdminDashboard onNavigate={setAdminView} />;
          case 'users':
            return <Users currentUser={user} />;
          case 'departments':
            return <Departments />;
          case 'vendors':
            return <VendorManagement />;
          case 'roles':
            return <RolesPermissions />;
          case 'settings':
            return <SystemSettings />;
          case 'profile':
            return (
              <Profile
                currentUser={user}
                onUserUpdated={(updated) => setUser(updated)}
              />
            );
          default:
            return <NotFound onBack={() => setAdminView('dashboard')} />;
        }
      };

      return (
        <DashboardLayout
          portalTitle="Admin Portal"
          navItems={ADMIN_NAV}
          activeKey={adminView}
          onNavigate={setAdminView}
          onOpenProfile={() => setAdminView('profile')}
          isProfileActive={adminView === 'profile'}
          currentUser={user}
          onLogout={handleLogout}
        >
          {renderAdminPage()}
        </DashboardLayout>
      );
    }

    if (user.role === 'manager') {
      const renderManagerPage = () => {
        switch (managerView) {
          case 'dashboard':
            return (
              <ManagerDashboard
                onNavigate={setManagerView}
                onSelectRequest={(id) =>
                  handleOpenApprovalDetails(id, 'dashboard')
                }
              />
            );
          case 'pending':
            return (
              <PendingApprovals
                onSelectRequest={(id) =>
                  handleOpenApprovalDetails(id, 'pending')
                }
              />
            );
          case 'approved':
            return (
              <ApprovedRequests
                onSelectRequest={(id) =>
                  handleOpenApprovalDetails(id, 'approved')
                }
              />
            );
          case 'rejected':
            return (
              <RejectedRequests
                onSelectRequest={(id) =>
                  handleOpenApprovalDetails(id, 'rejected')
                }
              />
            );
          case 'details':
            return (
              <ApprovalDetails
                requestId={selectedApprovalId}
                onBack={() =>
                  setManagerView(
                    managerReturnView === 'dashboard'
                      ? 'dashboard'
                      : managerReturnView
                  )
                }
              />
            );
          case 'profile':
            return (
              <Profile
                currentUser={user}
                onUserUpdated={(updated) => setUser(updated)}
              />
            );
          default:
            return <NotFound onBack={() => setManagerView('dashboard')} />;
        }
      };

      const managerActiveKey =
        managerView === 'details'
          ? managerReturnView === 'dashboard'
            ? 'pending'
            : managerReturnView
          : managerView;

      return (
        <DashboardLayout
          portalTitle="Manager Portal"
          navItems={MANAGER_NAV}
          activeKey={managerActiveKey}
          onNavigate={setManagerView}
          onOpenProfile={() => setManagerView('profile')}
          isProfileActive={managerView === 'profile'}
          currentUser={user}
          onLogout={handleLogout}
        >
          {renderManagerPage()}
        </DashboardLayout>
      );
    }

    const renderEmployeePage = () => {
      switch (employeeView) {
        case 'dashboard':
          return (
            <EmployeeDashboard
              onNavigate={setEmployeeView}
              onSelectRequest={handleOpenRequestDetails}
            />
          );
        case 'create-request':
          return (
            <CreateRequest
              onCreated={handleOpenRequestDetails}
              onCancel={() => setEmployeeView('my-requests')}
            />
          );
        case 'my-requests':
          return (
            <MyRequests
              onNavigate={setEmployeeView}
              onSelectRequest={handleOpenRequestDetails}
            />
          );
        case 'request-details':
          return (
            <RequestDetails
              requestId={selectedRequestId}
              onBack={() => setEmployeeView('my-requests')}
            />
          );
        case 'profile':
          return (
            <Profile
              currentUser={user}
              onUserUpdated={(updated) => setUser(updated)}
            />
          );
        default:
          return <NotFound onBack={() => setEmployeeView('dashboard')} />;
      }
    };

    const employeeActiveKey =
      employeeView === 'request-details' ? 'my-requests' : employeeView;

    return (
      <DashboardLayout
        portalTitle="Employee Portal"
        navItems={EMPLOYEE_NAV}
        activeKey={employeeActiveKey}
        onNavigate={setEmployeeView}
        onOpenProfile={() => setEmployeeView('profile')}
        isProfileActive={employeeView === 'profile'}
        currentUser={user}
        onLogout={handleLogout}
      >
        {renderEmployeePage()}
      </DashboardLayout>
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

  if (page === 'login') {
    return (
      <Login
        onForgotPassword={() => setPage('forgot-password')}
        onCreateAccount={() => setPage('register')}
        onBackToPortal={() => setPage('landing')}
        onLoginSuccess={(loggedInUser) => setUser(loggedInUser)}
      />
    );
  }

  return <NotFound onBack={() => setPage('landing')} />;
};

export default App;