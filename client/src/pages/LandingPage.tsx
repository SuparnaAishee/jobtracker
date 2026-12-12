import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { PipelineToy } from '../components/PipelineToy';
import { FeatureExplorer } from '../components/FeatureExplorer';
import { AiLoop } from '../components/AiLoop';
import { ScrollProgress } from '../components/Reveal';

export function LandingPage() {
  const { token } = useAuth();

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ink-50 transition-colors dark:bg-ink-950">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid bg-dot-grid opacity-60 dark:bg-dot-grid-dark"
      />
      <div
        aria-hidden
        className="parallax-slow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] bg-accent-glow"
      />

      <Header authed={!!token} />

      <main>
        <Hero authed={!!token} />
        <AiLoop />
        <FeatureExplorer />
        <ClosingCta authed={!!token} />
      </main>

      <Footer />
    </div>
  );
}

function Header({ authed }: { authed: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-200/70 bg-white/70 backdrop-blur-md transition-colors dark:border-ink-800/70 dark:bg-ink-950/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link to="/" className="flex items-center gap-2 text-base font-semibold tracking-tight text-ink-900 dark:text-ink-100">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-accent-500 to-accent-700 font-mono text-xs text-white shadow-glow">
            JT
          </span>
          JobTrackr
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {authed ? (
            <Link to="/dashboard" className="btn-primary px-3 py-1.5 text-sm">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary px-3 py-1.5 text-sm">
                Start free
              </Link>
            </>
          )}
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}

function Hero({ authed }: { authed: boolean }) {
  return (
    <section className="mx-auto max-w-5xl px-6 pb-16 pt-20 text-center sm:pt-28">
      <h1 className="mx-auto max-w-3xl text-balance text-5xl font-semibold leading-[1.05] tracking-tight text-ink-900 sm:text-6xl md:text-7xl dark:text-ink-50 animate-slide-up">
        Track every application.
        <br />
        <span className="bg-gradient-to-br from-accent-500 to-accent-700 bg-clip-text text-transparent">
          Tailor every pitch.
        </span>
      </h1>

      <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-600 dark:text-ink-400 animate-slide-up">
        Track applications, check your fit, and practice interviews with an AI
        coach that knows your resume.
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-3 animate-slide-up">
        {authed ? (
          <Link to="/dashboard" className="btn-primary text-base">
            Open your dashboard →
          </Link>
        ) : (
          <>
            <Link to="/register" className="btn-primary text-base">
              Start free
            </Link>
            <Link to="/login" className="btn-ghost text-base">
              Sign in
            </Link>
          </>
        )}
      </div>

      <div className="mt-6 text-xs text-ink-500 dark:text-ink-500">
        Free, self-hostable and open source.
      </div>

      <div className="mt-14" data-reveal>
        <PipelineToy />
      </div>

      <div aria-hidden className="fade-on-scroll mt-12 flex flex-col items-center gap-2 text-xs text-ink-400 dark:text-ink-500">
        <span className="flex h-8 w-5 justify-center rounded-full border-2 border-current pt-1.5">
          <span className="scroll-dot h-1.5 w-1 rounded-full bg-current" />
        </span>
        Scroll
      </div>
    </section>
  );
}

function ClosingCta({ authed }: { authed: boolean }) {
  return (
    <section className="mx-auto max-w-4xl px-6 py-20">
      <div className="card relative overflow-hidden p-12 text-center">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-br from-accent-500/10 via-transparent to-accent-700/10"
        />
        <h2 className="text-balance text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl dark:text-ink-50">
          Take your job search seriously.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base text-ink-600 dark:text-ink-400">
          Stop re-tailoring resumes from memory. Start with the pipeline, the
          analytics, and the AI coach you should have had from day one.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {authed ? (
            <Link to="/dashboard" className="btn-primary text-base">
              Open dashboard →
            </Link>
          ) : (
            <Link to="/register" className="btn-primary text-base">
              Create your account
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-ink-200/70 dark:border-ink-800/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-xs text-ink-500 dark:text-ink-500">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-gradient-to-br from-accent-500 to-accent-700 font-mono text-[9px] text-white">
            JT
          </span>
          <span>JobTrackr — a 2026 portfolio project.</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="hover:text-ink-700 dark:hover:text-ink-300">
            Sign in
          </Link>
          <Link to="/register" className="hover:text-ink-700 dark:hover:text-ink-300">
            Start free
          </Link>
        </div>
      </div>
    </footer>
  );
}
