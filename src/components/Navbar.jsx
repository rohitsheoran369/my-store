import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { logout } from '../firebase/auth';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { itemCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  const isAdmin = user?.email === import.meta.env.VITE_ADMIN_EMAIL;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 glass shadow-soft"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="text-xl md:text-2xl font-semibold text-gradient tracking-tight">
            XFH Store
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-brown-500 hover:text-brown-700 transition-colors text-sm font-medium">
              Home
            </Link>
            <Link to="/products" className="text-brown-500 hover:text-brown-700 transition-colors text-sm font-medium">
              Shop
            </Link>
            {user && (
              <Link to="/orders" className="text-brown-500 hover:text-brown-700 transition-colors text-sm font-medium">
                Orders
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" className="text-brown-500 hover:text-brown-700 transition-colors text-sm font-medium">
                Admin
              </Link>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative p-2 text-brown-500 hover:text-brown-700 transition-colors">
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brown-400 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium">
                  {itemCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <span className="text-sm text-brown-500">{user.name || user.email}</span>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm text-brown-500 border border-brown-200 rounded-full hover:bg-brown-100 transition-all"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden md:block px-5 py-2.5 text-sm bg-brown-600 text-white rounded-full hover:bg-brown-700 transition-all shadow-soft"
              >
                Sign In
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-brown-500"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-beige-200"
          >
            <div className="px-4 py-4 space-y-3">
              <Link to="/" onClick={() => setMobileOpen(false)} className="block text-brown-500 hover:text-brown-700 py-2 text-sm font-medium">
                Home
              </Link>
              <Link to="/products" onClick={() => setMobileOpen(false)} className="block text-brown-500 hover:text-brown-700 py-2 text-sm font-medium">
                Shop
              </Link>
              {user && (
                <Link to="/orders" onClick={() => setMobileOpen(false)} className="block text-brown-500 hover:text-brown-700 py-2 text-sm font-medium">
                  Orders
                </Link>
              )}
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileOpen(false)} className="block text-brown-500 hover:text-brown-700 py-2 text-sm font-medium">
                  Admin
                </Link>
              )}
              {user ? (
                <div className="pt-2 border-t border-beige-200">
                  <p className="text-sm text-brown-500 mb-2">{user.name || user.email}</p>
                  <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="w-full text-left text-sm text-brown-500 py-2">
                    Logout
                  </button>
                </div>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block text-center px-5 py-2.5 text-sm bg-brown-600 text-white rounded-full">
                  Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
