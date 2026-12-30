import { Navigate } from 'react-router-dom';

const RoleBasedRoute = ({
  user,
  allowedRoles = [],
  fallbackPath = '/',
  children,
}) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
};

export default RoleBasedRoute;
