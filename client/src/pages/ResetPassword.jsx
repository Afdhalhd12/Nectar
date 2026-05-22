import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Lock, Check } from 'lucide-react';
import axios from 'axios';

export const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data } = await axios.post(`/api/auth/reset-password/${token}`, { password });
      setMessage(data.message);
      window.showToast('Password reset successfully!', 'success');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Link may be expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-20 px-6 flex items-center justify-center min-h-[90vh]">
      <div className="max-w-md w-full bg-white border border-brand-clay-dark p-8 rounded-4xl shadow-2xl space-y-6">
        {/* Title */}
        <div className="text-center space-y-2">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Security Update</span>
          <h2 className="text-3xl font-black font-heading tracking-tight text-brand-dark uppercase">
            RESET PASSWORD
          </h2>
        </div>

        {message ? (
          <div className="bg-brand-mint-light/50 border border-brand-mint/20 text-brand-mint rounded-3xl p-6 text-center text-xs font-semibold space-y-2">
            <p>{message}</p>
            <p className="text-[10px] text-neutral-400">Redirecting to login shortly...</p>
            <Link to="/login" className="inline-block text-brand-peach hover:underline font-bold mt-4">
              Login Now
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* New Password */}
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-brand-dark/40" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="NEW PASSWORD"
                className="w-full pl-11 pr-5 py-3.5 text-xs font-semibold rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
              />
            </div>

            {/* Confirm New Password */}
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-brand-dark/40" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="CONFIRM NEW PASSWORD"
                className="w-full pl-11 pr-5 py-3.5 text-xs font-semibold rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
              />
            </div>

            {error && <p className="text-red-500 text-xs font-semibold text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-dark hover:bg-brand-peach text-white py-4 rounded-full font-bold font-heading text-sm uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
            >
              <Check size={16} />
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
