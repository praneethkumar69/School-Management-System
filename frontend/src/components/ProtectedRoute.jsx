import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Wraps a route to require authentication.
 * Optionally restrict to specific roles.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to the user's own dashboard
    const dashMap = { admin: '/admin', teacher: '/teacher', student: '/student' };
    return <Navigate to={dashMap[user.role] || '/login'} replace />;
  }

  return children;
};

export default ProtectedRoute;
