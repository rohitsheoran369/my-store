import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { login, register } from '../firebase/auth';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password || (!isLogin && !form.name)) {
      toast.error('Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        await register(form.email, form.password, form.name);
        toast.success('Account created successfully!');
      }
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Authentication failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen pt-20 md:pt-24 pb-16 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md px-4"
      >
        <div className="bg-white rounded-3xl p-8 md:p-10 shadow-medium">
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-3xl font-semibold text-brown-700 mb-2">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-brown-400 text-sm">
              {isLogin ? 'Sign in to your XFH Store account' : 'Join XFH Store today'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm text-brown-500 mb-1">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200"
                  placeholder="John Doe"
                />
              </div>
            )}
            <div>
              <label className="block text-sm text-brown-500 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm text-brown-500 mb-1">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-3 bg-beige-50 border border-beige-200 rounded-xl text-sm text-brown-700 focus:outline-none focus:ring-2 focus:ring-brown-200"
                placeholder="&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-brown-600 text-white rounded-full text-sm font-medium hover:bg-brown-700 transition-all shadow-medium disabled:opacity-50"
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-brown-400">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button onClick={() => setIsLogin(!isLogin)} className="text-brown-600 font-medium hover:text-brown-700 transition-colors">
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
