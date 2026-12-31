import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import Landing from '../pages/landing/Landing';
import Login from '../pages/auth/Login';
import ForgotPassword from '../pages/auth/ForgotPassword';
import DashboardLayout from '../components/layout/DashboardLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import Users from '../pages/admin/Users';
import Departments from '../pages/admin/Departments';
import VendorManagement from '../pages/admin/VendorManagement';
import RolesPermissions from '../pages/admin/RolesPermissions';
import SystemSettings from '../pages/admin/SystemSettings';
import EmployeeDashboard from '../pages/employee/EmployeeDashboard';
import CreateRequest from '../pages/employee/CreateRequest';
import MyRequests from '../pages/employee/MyRequests';
import RequestDetails from '../pages/employee/RequestDetails';
import ManagerDashboard from '../pages/manager/ManagerDashboard';
import PendingApprovals from '../pages/manager/PendingApprovals';
import ApprovedRequests from '../pages/manager/ApprovedRequests';
import RejectedRequests from '../pages/manager/RejectedRequests';
import ApprovalDetails from '../pages/manager/ApprovalDetails';
import ProcurementDashboard from '../pages/procurement/ProcurementDashboard';
import Vendors from '../pages/procurement/Vendors';
import PurchaseOrders from '../pages/procurement/PurchaseOrders';
import CreatePurchaseOrder from '../pages/procurement/CreatePurchaseOrder';
import DeliveryTracking from '../pages/procurement/DeliveryTracking';
import ProcurementReports from '../pages/procurement/ProcurementReports';
import Profile from '../pages/shared/Profile';
import NotFound from '../pages/shared/NotFound';
import { useIsMobile } from '../hooks/useIsMobile';
import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';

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

const PROCUREMENT_NAV = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'vendors', label: 'Vendors' },
  { key: 'orders', label: 'Purchase Orders' },
  { key: 'create-po', label: 'Create Purchase Order' },
  { key: 'deliveries', label: 'Delivery Tracking' },
  { key: 'reports', label: 'Reports' },
];

const EMPLOYEE_NAV = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'create-request', label: 'Create Request' },
  { key: 'my-requests', label: 'My Requests' },
];

const ROLE_HOME = {
  admin: '/admin/dashboard',
  manager: '/manager/dashboard',
  procurement: '/procurement/dashboard',
  employee: '/employee/dashboard',
};

const getRoleHome = (role) => ROLE_HOME[role] || '/employee/dashboard';

const PortalShell = ({
  portalTitle,
  basePath,
  navItems,
  user,
  isMobile,
  onLogout,
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const relativePath = location.pathname.startsWith(`${basePath}/`)
    ? location.pathname.slice(basePath.length + 1)
    : 'dashboard';
  const segment = relativePath.split('/')[0] || 'dashboard';
  const isProfileActive = segment === 'profile';

  let activeKey = segment;
  if (basePath === '/employee' && segment === 'requests') {
    activeKey = 'my-requests';
  }
  if (basePath === '/manager' && segment === 'approvals') {
    const origin = location.state?.from;
    activeKey =
      origin && origin !== 'dashboard' && origin !== 'details'
        ? origin
        : 'pending';
  }

  return (
    <DashboardLayout
      portalTitle={portalTitle}
      navItems={navItems}
      activeKey={activeKey}
      onNavigate={(key) => navigate(`${basePath}/${key}`)}
      onOpenProfile={() => navigate(`${basePath}/profile`)}
      isProfileActive={isProfileActive}
      currentUser={user}
      onLogout={() => {
        onLogout();
        navigate(isMobile ? '/login' : '/', { replace: true });
      }}
    >
      {children}
    </DashboardLayout>
  );
};

const EmployeeRequestDetailsRoute = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <RequestDetails
      requestId={id}
      onBack={() => navigate('/employee/my-requests')}
    />
  );
};

const ManagerApprovalDetailsRoute = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const returnView = location.state?.from || 'pending';

  return (
    <ApprovalDetails
      requestId={id}
      onBack={() =>
        navigate(
          returnView === 'dashboard'
            ? '/manager/dashboard'
            : `/manager/${returnView}`
        )
      }
    />
  );
};

const ProcurementCreatePORoute = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const preselectedRequest = location.state?.preselectedRequest || null;

  return (
    <CreatePurchaseOrder
      preselectedRequest={preselectedRequest}
      onCreated={() => navigate('/procurement/orders')}
      onCancel={() => navigate('/procurement/orders')}
    />
  );
};

const AppRoutes = ({ user, onLoginSuccess, onLogout, onUserUpdated }) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleLoginSuccess = (loggedInUser) => {
    onLoginSuccess(loggedInUser);
    navigate(getRoleHome(loggedInUser.role), { replace: true });
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? (
            <Navigate to={getRoleHome(user.role)} replace />
          ) : isMobile ? (
            <Navigate to="/login" replace />
          ) : (
            <Landing onLoginClick={() => navigate('/login')} />
          )
        }
      />

      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={getRoleHome(user.role)} replace />
          ) : (
            <Login
              onForgotPassword={() => navigate('/forgot-password')}
              onBackToPortal={isMobile ? undefined : () => navigate('/')}
              onLoginSuccess={handleLoginSuccess}
            />
          )
        }
      />

      <Route
        path="/forgot-password"
        element={
          user ? (
            <Navigate to={getRoleHome(user.role)} replace />
          ) : (
            <ForgotPassword onBackToLogin={() => navigate('/login')} />
          )
        }
      />

      <Route
        path="/admin/*"
        element={
          <ProtectedRoute user={user}>
            <RoleBasedRoute
              user={user}
              allowedRoles={['admin']}
              fallbackPath={getRoleHome(user?.role)}
            >
              <PortalShell
                portalTitle="Admin Portal"
                basePath="/admin"
                navItems={ADMIN_NAV}
                user={user}
                isMobile={isMobile}
                onLogout={onLogout}
              >
                <Routes>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route
                    path="dashboard"
                    element={
                      <AdminDashboard
                        onNavigate={(key) => navigate(`/admin/${key}`)}
                      />
                    }
                  />
                  <Route path="users" element={<Users currentUser={user} />} />
                  <Route path="departments" element={<Departments />} />
                  <Route path="vendors" element={<VendorManagement />} />
                  <Route path="roles" element={<RolesPermissions />} />
                  <Route path="settings" element={<SystemSettings />} />
                  <Route
                    path="profile"
                    element={
                      <Profile
                        currentUser={user}
                        onUserUpdated={onUserUpdated}
                      />
                    }
                  />
                  <Route
                    path="*"
                    element={
                      <NotFound onBack={() => navigate('/admin/dashboard')} />
                    }
                  />
                </Routes>
              </PortalShell>
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/manager/*"
        element={
          <ProtectedRoute user={user}>
            <RoleBasedRoute
              user={user}
              allowedRoles={['manager']}
              fallbackPath={getRoleHome(user?.role)}
            >
              <PortalShell
                portalTitle="Manager Portal"
                basePath="/manager"
                navItems={MANAGER_NAV}
                user={user}
                isMobile={isMobile}
                onLogout={onLogout}
              >
                <Routes>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route
                    path="dashboard"
                    element={
                      <ManagerDashboard
                        onNavigate={(key) => navigate(`/manager/${key}`)}
                        onSelectRequest={(id) =>
                          navigate(`/manager/approvals/${id}`, {
                            state: { from: 'dashboard' },
                          })
                        }
                      />
                    }
                  />
                  <Route
                    path="pending"
                    element={
                      <PendingApprovals
                        onSelectRequest={(id) =>
                          navigate(`/manager/approvals/${id}`, {
                            state: { from: 'pending' },
                          })
                        }
                      />
                    }
                  />
                  <Route
                    path="approved"
                    element={
                      <ApprovedRequests
                        onSelectRequest={(id) =>
                          navigate(`/manager/approvals/${id}`, {
                            state: { from: 'approved' },
                          })
                        }
                      />
                    }
                  />
                  <Route
                    path="rejected"
                    element={
                      <RejectedRequests
                        onSelectRequest={(id) =>
                          navigate(`/manager/approvals/${id}`, {
                            state: { from: 'rejected' },
                          })
                        }
                      />
                    }
                  />
                  <Route
                    path="approvals/:id"
                    element={<ManagerApprovalDetailsRoute />}
                  />
                  <Route
                    path="profile"
                    element={
                      <Profile
                        currentUser={user}
                        onUserUpdated={onUserUpdated}
                      />
                    }
                  />
                  <Route
                    path="*"
                    element={
                      <NotFound onBack={() => navigate('/manager/dashboard')} />
                    }
                  />
                </Routes>
              </PortalShell>
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/procurement/*"
        element={
          <ProtectedRoute user={user}>
            <RoleBasedRoute
              user={user}
              allowedRoles={['procurement']}
              fallbackPath={getRoleHome(user?.role)}
            >
              <PortalShell
                portalTitle="Procurement Portal"
                basePath="/procurement"
                navItems={PROCUREMENT_NAV}
                user={user}
                isMobile={isMobile}
                onLogout={onLogout}
              >
                <Routes>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route
                    path="dashboard"
                    element={
                      <ProcurementDashboard
                        onNavigate={(key) => navigate(`/procurement/${key}`)}
                        onCreateFromRequest={(reqItem) =>
                          navigate('/procurement/create-po', {
                            state: { preselectedRequest: reqItem },
                          })
                        }
                      />
                    }
                  />
                  <Route path="vendors" element={<Vendors />} />
                  <Route
                    path="orders"
                    element={
                      <PurchaseOrders
                        onNavigate={(key) => navigate(`/procurement/${key}`)}
                      />
                    }
                  />
                  <Route
                    path="create-po"
                    element={<ProcurementCreatePORoute />}
                  />
                  <Route path="deliveries" element={<DeliveryTracking />} />
                  <Route path="reports" element={<ProcurementReports />} />
                  <Route
                    path="profile"
                    element={
                      <Profile
                        currentUser={user}
                        onUserUpdated={onUserUpdated}
                      />
                    }
                  />
                  <Route
                    path="*"
                    element={
                      <NotFound
                        onBack={() => navigate('/procurement/dashboard')}
                      />
                    }
                  />
                </Routes>
              </PortalShell>
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/employee/*"
        element={
          <ProtectedRoute user={user}>
            <RoleBasedRoute
              user={user}
              allowedRoles={['employee']}
              fallbackPath={getRoleHome(user?.role)}
            >
              <PortalShell
                portalTitle="Employee Portal"
                basePath="/employee"
                navItems={EMPLOYEE_NAV}
                user={user}
                isMobile={isMobile}
                onLogout={onLogout}
              >
                <Routes>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route
                    path="dashboard"
                    element={
                      <EmployeeDashboard
                        onNavigate={(key) => navigate(`/employee/${key}`)}
                        onSelectRequest={(id) =>
                          navigate(`/employee/requests/${id}`)
                        }
                      />
                    }
                  />
                  <Route
                    path="create-request"
                    element={
                      <CreateRequest
                        onCreated={(id) =>
                          navigate(`/employee/requests/${id}`)
                        }
                        onCancel={() => navigate('/employee/my-requests')}
                      />
                    }
                  />
                  <Route
                    path="my-requests"
                    element={
                      <MyRequests
                        onNavigate={(key) => navigate(`/employee/${key}`)}
                        onSelectRequest={(id) =>
                          navigate(`/employee/requests/${id}`)
                        }
                      />
                    }
                  />
                  <Route
                    path="requests/:id"
                    element={<EmployeeRequestDetailsRoute />}
                  />
                  <Route
                    path="profile"
                    element={
                      <Profile
                        currentUser={user}
                        onUserUpdated={onUserUpdated}
                      />
                    }
                  />
                  <Route
                    path="*"
                    element={
                      <NotFound
                        onBack={() => navigate('/employee/dashboard')}
                      />
                    }
                  />
                </Routes>
              </PortalShell>
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={
          <NotFound
            onBack={() =>
              navigate(
                user ? getRoleHome(user.role) : isMobile ? '/login' : '/'
              )
            }
          />
        }
      />
    </Routes>
  );
};

export default AppRoutes;
