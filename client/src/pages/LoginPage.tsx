import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { HttpError } from '../api/client';
import { ThemeToggle } from '../components/ThemeToggle';
import { Logo } from '../components/Logo';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../auth/demo';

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
    <AuthShell title="Sign in" subtitle="Pick up your job search where you left off.">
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
        className="group flex w-full items-center gap-3 rounded-xl border border-ink-200 bg-ink-50 p-3 text-left transition-colors hover:border-accent-400 hover:bg-accent-50 disabled:opacity-60 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-accent-500/60 dark:hover:bg-accent-500/10"
      >
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-marigold-400 text-ink-950">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink-900 dark:text-ink-50">
            {submitting === 'demo' ? 'Signing in to the demo…' : 'Try the demo account'}
          </span>
          <span className="block truncate text-xs text-ink-500 dark:text-ink-400">
            {DEMO_EMAIL}, password {DEMO_PASSWORD}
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
    <div className="grid min-h-screen bg-white transition-colors dark:bg-ink-950 lg:grid-cols-[1fr_1fr]">
      <div className="flex min-h-screen flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-4xl font-semibold text-ink-900 dark:text-ink-50">{title}</h1>
          <p className="mt-2 text-[15px] text-ink-600 dark:text-ink-400">{subtitle}</p>
          <div className="mt-8 animate-slide-up">{children}</div>
        </div>
      </div>
      <AuthPanel />
    </div>
  );
}

const STEPS = ['Saved', 'Applied', 'Interview', 'Offer'];

/** Decorative side panel: the logo's stepped path, drawn large with the stage names. */
function AuthPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-accent-700 p-12 text-white dark:bg-accent-900 lg:flex lg:flex-col lg:justify-between">
      <p className="max-w-sm font-display text-3xl font-semibold leading-tight tracking-tight">
        Every application, from saved to signed.
      </p>
      <svg viewBox="0 0 400 300" className="w-full max-w-lg" aria-hidden>
        <path
          d="M20 270 V210 H110 V150 H200 V90 H290 V40 H350"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {STEPS.map((label, i) => {
          const x = 20 + i * 90;
          const y = 210 - i * 60 + (i === 3 ? 10 : 0);
          return (
            <g key={label}>
              <circle cx={x} cy={y} r={i === 3 ? 9 : 5} fill={i === 3 ? '#E9A23B' : '#fff'} />
              <text x={x + (i === 3 ? 16 : 12)} y={y - 12} fill="#fff" fillOpacity={i === 3 ? 1 : 0.75} fontSize="15" fontFamily="IBM Plex Sans, sans-serif">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="max-w-sm text-sm leading-relaxed text-accent-100/80">
        Track applications, score your fit against each job post, and practice the interview before it happens.
      </p>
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
