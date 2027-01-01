import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Loader } from './Loader.jsx';

export const RequireAuth = () => {
  const { status, user } = useSelector(state => state.session);
  const location = useLocation();

  if (status === 'checking') return <Loader />;
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
};

export const RequireAdmin = () => {
  const user = useSelector(state => state.session.user);
  return user.isAdmin ? <Outlet /> : <Navigate to="/home" replace />;
};

export const GuestOnly = () => {
  const { status, user } = useSelector(state => state.session);
  const location = useLocation();

  if (status === 'checking') return <Loader />;
  if (user) return <Navigate to={location.state?.from ?? '/home'} replace />;
  return <Outlet />;
};
