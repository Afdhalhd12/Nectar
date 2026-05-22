import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirect);
    }
  }, [isAuthenticated, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(email, password);
      window.showToast('Successfully logged in!', 'success');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-20 px-6 flex items-center justify-center min-h-[90vh]">
      <div className="max-w-md w-full bg-white border border-brand-clay-dark p-8 rounded-4xl shadow-2xl space-y-6">
        {/* Title */}
        <div className="text-center space-y-2">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Welcome Back</span>
          <h2 className="text-3xl font-black font-heading tracking-tight text-brand-dark uppercase">
            SIGN IN TO NECTAR
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email input */}
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-brand-dark/40" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="EMAIL ADDRESS"
              className="w-full pl-11 pr-5 py-3.5 text-xs font-semibold rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
            />
          </div>

          {/* Password input */}
          <div className="relative">
            <Lock size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-brand-dark/40" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="PASSWORD"
              className="w-full pl-11 pr-5 py-3.5 text-xs font-semibold rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
            />
          </div>

          <div className="flex justify-end text-xs font-bold">
            <Link to="/forgot-password" className="text-brand-peach hover:underline">
              Forgot Password?
            </Link>
          </div>

          {error && <p className="text-red-500 text-xs font-semibold text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-dark hover:bg-brand-peach text-white py-4 rounded-full font-bold font-heading text-sm uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
          >
            <LogIn size={16} />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs font-bold text-brand-dark/60">
          New to Nectar?{' '}
          <Link to={`/register?redirect=${redirect}`} className="text-brand-peach hover:underline">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
