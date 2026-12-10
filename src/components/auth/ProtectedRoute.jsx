import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

export default function ProtectedRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const location = useLocation();

  if (!isAuthenticated || !token || user?.role !== 'super_admin') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
