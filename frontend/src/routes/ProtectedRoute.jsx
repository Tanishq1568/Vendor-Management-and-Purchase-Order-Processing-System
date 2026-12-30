import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ user, redirectTo = '/login', children }) => {
  if (!user) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default ProtectedRoute;
