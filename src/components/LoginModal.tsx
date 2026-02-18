import { useState, useEffect, useCallback } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { login, signUp } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const resetForm = useCallback(() => {
    setUsername('');
    setEmail('');
    setPassword('');
    setError(null);
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setError(null);
      setSubmitting(true);
      try {
        if (mode === 'signin') {
          await login(username, password);
        } else {
          await signUp(username, email, password);
        }
        onClose();
      } catch (err: unknown) {
        const axErr = err as { response?: { data?: { detail?: string | string[] }; status?: number } };
        let message = 'An error occurred';
        if (axErr?.response?.data) {
          const d = axErr.response.data;
          if (typeof d.detail === 'string') message = d.detail;
          else if (Array.isArray(d.detail)) message = d.detail.join(', ');
          else if (typeof d === 'object' && d !== null) {
            const first = Object.values(d)[0];
            message = Array.isArray(first) ? first[0] : String(first);
          }
        } else if (err instanceof Error) message = err.message;
        setError(message);
      } finally {
        setSubmitting(false);
      }
    },
    [mode, username, email, password, login, signUp, onClose]
  );

  const switchMode = useCallback(() => {
    setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
    resetForm();
  }, [resetForm]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="relative w-full max-w-sm bg-white border border-stone-200 rounded-2xl p-6 shadow-xl">
        <h2 id="login-modal-title" className="text-lg font-medium text-stone-800 mb-4">
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="modal-username" className="block text-sm text-stone-600 mb-1">
              Username
            </label>
            <input
              id="modal-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            />
          </div>
          {mode === 'signup' && (
            <div>
              <label htmlFor="modal-email" className="block text-sm text-stone-600 mb-1">
                Email
              </label>
              <input
                id="modal-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
              />
            </div>
          )}
          <div>
            <label htmlFor="modal-password" className="block text-sm text-stone-600 mb-1">
              Password
            </label>
            <input
              id="modal-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              required
              className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            />
          </div>
          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-stone-600 hover:text-stone-800 transition-colors rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 bg-stone-800 text-white font-medium rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {submitting
                ? mode === 'signin'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'signin'
                  ? 'Sign in'
                  : 'Sign up'}
            </button>
          </div>
        </form>
        <p className="mt-4 text-center text-sm text-stone-500">
          {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={switchMode}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
