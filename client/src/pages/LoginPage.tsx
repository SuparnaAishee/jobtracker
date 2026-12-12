import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { HttpError } from '../api/client';
import { ThemeToggle } from '../components/ThemeToggle';

// Shared demo account with sample data, so visitors can explore without signing up.
// Override at build time with VITE_DEMO_EMAIL / VITE_DEMO_PASSWORD.
const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL || 'diag11230@example.com';
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || 'Passw0rd!23';

export function LoginPage() {
  const { login, token, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<'form' | 'demo' | null>(null);

  if (loading) return null;
  if (token) return <Navigate to="/dashboard" replace />;

  const signIn = async (mail: string, pass: string, via: 'form' | 'demo') => {
    setError(null);
    setSubmitting(via);
    try {
      await login(mail, pass);
      navigate('/dashboard');
    } catch (err) {
      if (err instanceof HttpError) {
        setError(err.body?.detail ?? err.body?.title ?? err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Login failed.');
      }
    } finally {
      setSubmitting(null);
    }
  };

  const handle = (e: FormEvent) => {
    e.preventDefault();
    signIn(email, password, 'form');
  };

  const useDemo = () => {
    // Show the credentials in the form so visitors can see what was used.
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    signIn(DEMO_EMAIL, DEMO_PASSWORD, 'demo');
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your job-search workspace">
      <form onSubmit={handle} className="space-y-4">
        <Field label="Email">
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input"
          />
        </Field>
        <Field label="Password">
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="input"
          />
        </Field>
        {error && (
          <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}
        <button type="submit" disabled={submitting !== null} className="btn-primary w-full">
          {submitting === 'form' ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-ink-400">
        <span className="h-px flex-1 bg-ink-200 dark:bg-ink-800" />
        or
        <span className="h-px flex-1 bg-ink-200 dark:bg-ink-800" />
      </div>

      <button
        type="button"
        onClick={useDemo}
        disabled={submitting !== null}
        className="group flex w-full items-center gap-3 rounded-lg border border-dashed border-accent-300 bg-accent-50/60 p-3 text-left transition-colors hover:border-accent-500 hover:bg-accent-50 disabled:opacity-60 dark:border-accent-500/40 dark:bg-accent-500/5 dark:hover:bg-accent-500/10"
      >
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-600 text-white transition-transform group-hover:scale-105 dark:bg-accent-500">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink-900 dark:text-ink-50">
            {submitting === 'demo' ? 'Signing in to the demo…' : 'Try the demo account'}
          </span>
          <span className="block truncate text-xs text-ink-500 dark:text-ink-400">
            {DEMO_EMAIL} · {DEMO_PASSWORD}
          </span>
        </span>
      </button>
      <p className="mt-6 text-center text-sm text-ink-600 dark:text-ink-400">
        New here?{' '}
        <Link to="/register" className="font-medium text-ink-900 underline-offset-4 hover:underline dark:text-ink-100">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-ink-50 transition-colors dark:bg-ink-950">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid bg-dot-grid opacity-60 dark:bg-dot-grid-dark"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-accent-glow"
      />
      <div className="absolute right-6 top-6">
        <ThemeToggle />
      </div>
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
        <div className="mb-8 flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-accent-500 to-accent-700 font-mono text-sm text-white shadow-glow">
            JT
          </span>
          <span className="text-lg font-semibold tracking-tight">JobTrackr</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink-900 dark:text-ink-50">
          {title}
        </h1>
        <p className="mt-1 text-sm text-ink-600 dark:text-ink-400">{subtitle}</p>
        <div className="card mt-8 p-6 animate-slide-up">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
