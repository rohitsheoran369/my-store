import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;

  console.log('AdminRoute check:', { loading, user, adminEmail, userEmail: user?.email, isMatch: user?.email === adminEmail });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-brown-400 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    console.log('AdminRoute: no user, redirecting to /admin/login');
    return <Navigate to="/admin/login" replace />;
  }

  if (user.email !== adminEmail) {
    console.log('AdminRoute: email mismatch', user.email, '!==', adminEmail, 'redirecting to /admin/login');
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default AdminRoute;
