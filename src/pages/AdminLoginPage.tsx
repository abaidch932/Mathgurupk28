import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Lock } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { SUPABASE_NOT_CONFIGURED_MESSAGE } from '../lib/supabase';

export function AdminLoginPage() {
  const { user, authReady, isAdmin, adminChecked, isConfigured, signInWithPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authReady && adminChecked && user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authReady, adminChecked, user, isAdmin, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isConfigured) {
      setError(SUPABASE_NOT_CONFIGURED_MESSAGE);
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithPassword(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('not authorized')) {
        setError('You are not authorized to access the admin panel.');
      } else if (message.toLowerCase().includes('invalid path specified')) {
        setError(
          'Your VITE_SUPABASE_URL has an extra path (like /rest/v1 or /auth/v1). Set it to only https://YOUR-PROJECT-ID.supabase.co in your environment variables and redeploy.'
        );
      } else if (message.toLowerCase().includes('invalid login credentials')) {
        setError('Invalid email address or password.');
      } else {
        setError(message || 'Unable to sign in. Please check your credentials.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-purple-soft via-white to-brand-gray flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4">
            <Logo variant="dark" />
          </Link>
          <h1 className="text-2xl font-bold text-brand-navy">Admin Login</h1>
          <p className="text-sm text-brand-navy/65 mt-1">
            Authorized Math Guru PK administrators only.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-brand-navy/5 border border-brand-gray p-7 sm:p-8 space-y-5">
          {!isConfigured && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-start gap-2.5 leading-relaxed">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>{SUPABASE_NOT_CONFIGURED_MESSAGE}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-brand-navy mb-1.5"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full h-11 px-4 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-brand-navy mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-11 px-4 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>

            {error && (
              <p
                className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 leading-relaxed"
                role="alert"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="w-full h-11 rounded-xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {submitting ? 'Signing In...' : 'Login'}
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-brand-navy/65 hover:text-brand-purple transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Math Guru PK
          </Link>
        </div>
      </div>
    </div>
  );
}
