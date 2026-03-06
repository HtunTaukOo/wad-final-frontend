import { useUser } from '../contexts/UserContext';
import { Navigate } from 'react-router-dom';

export default function RequireAuth({ children }) {
  const { user } = useUser();

  if (!user.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
