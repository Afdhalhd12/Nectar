import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, HelpCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data } = await axios.post('/api/auth/forgot-password', { email });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Verify your email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-20 px-6 flex items-center justify-center min-h-[90vh]">
      <div className="max-w-md w-full bg-white border border-brand-clay-dark p-8 rounded-4xl shadow-2xl space-y-6">
        {/* Title */}
        <div className="text-center space-y-2">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Security</span>
          <h2 className="text-3xl font-black font-heading tracking-tight text-brand-dark uppercase">
            FORGOT PASSWORD
          </h2>
        </div>

        <p className="text-xs text-brand-dark/60 font-semibold leading-relaxed text-center max-w-xs mx-auto">
          Input your registered email. We will dispatch a recovery link to reset your account credentials (and log it in the terminal console).
        </p>

        {message ? (
          <div className="bg-brand-mint-light/50 border border-brand-mint/20 text-brand-mint rounded-3xl p-6 text-center text-xs font-semibold space-y-4">
            <p>{message}</p>
            <p className="text-[10px] text-neutral-400">If you are working locally, check the server terminal outputs for the generated password recovery link.</p>
            <Link to="/login" className="inline-block text-brand-peach hover:underline font-bold mt-2">
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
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

            {error && <p className="text-red-500 text-xs font-semibold text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-dark hover:bg-brand-peach text-white py-4 rounded-full font-bold font-heading text-sm uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
            >
              <HelpCircle size={16} />
              {loading ? 'Dispatched...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="text-center font-bold text-xs">
          <Link to="/login" className="text-brand-dark/60 hover:text-brand-peach flex items-center gap-1 justify-center">
            <ArrowLeft size={12} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
