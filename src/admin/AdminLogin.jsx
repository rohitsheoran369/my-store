import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { login } from '../firebase/auth';
import toast from 'react-hot-toast';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.email !== import.meta.env.VITE_ADMIN_EMAIL) {
        toast.error('Access denied. Admin only.');
        navigate('/');
        return;
      }
      toast.success('Welcome, Admin!');
      navigate('/admin');
    } catch (error) {
      toast.error(error.message || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen pt-20 md:pt-24 pb-16 flex items-center justify-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md px-4">
        <div className="bg-white rounded-3xl p-8 md:p-10 shadow-medium">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-brown-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-brown-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-brown-700 mb-2">Admin Access</h1>
            <p className="text-brown-400 text-sm">Sign in to manage your store</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-brown-500 mb-1">Admin Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
            </div>
            <div>
              <label className="block text-sm text-brown-500 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-4 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all shadow-medium disabled:opacity-50">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
