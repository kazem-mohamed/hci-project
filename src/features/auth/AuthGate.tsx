import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useDemoAuth } from '../../context/DemoAuthContext';

export function AuthGate() {
  const { account } = useDemoAuth();
  const location = useLocation();
  return account ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
}
