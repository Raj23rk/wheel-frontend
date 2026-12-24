import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { FiEye, FiLock, FiMail, FiArrowRight, FiLoader, FiKey } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const AdminLoginPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@theeyeland.in');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen bg-app-gradient flex items-center justify-center p-4">
      <div className="glass-card max-w-md w-full p-8 space-y-6 shadow-2xl border-white/20">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-20 h-14 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-lg p-1.5 overflow-hidden">
            <img
              src="/images/tel-logo.jpg"
              alt="THE EYE LAND Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-display font-bold text-white tracking-wide">
            THE EYE LAND OPTICALS
          </h1>
          <p className="text-white/60 text-sm">Spin & Win Administration Portal</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-200 text-sm text-center animate-fade-in">
              {error}
            </div>
          )}

          <div>
            <label className="block text-white/80 text-xs font-semibold uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 w-5 h-5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@theeyeland.in"
                className="input-dark pl-12 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-white/80 text-xs font-semibold uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 w-5 h-5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-dark pl-12 text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 text-base font-bold shadow-lg shadow-gold-500/30"
          >
            {loading ? (
              <FiLoader className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Sign In to Dashboard <FiArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        {/* Demo Fill Helper */}
        <div className="pt-4 border-t border-white/10 text-center">
          <button
            type="button"
            onClick={handleFillDemo}
            className="inline-flex items-center gap-1.5 text-gold-300 hover:text-gold-200 text-xs font-medium"
          >
            <FiKey className="w-3.5 h-3.5" /> Auto-fill Default Admin Credentials
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
