import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../auth/demo';
import { ThemeToggle } from '../components/ThemeToggle';
import { PipelineToy } from '../components/PipelineToy';
import { FeatureExplorer } from '../components/FeatureExplorer';
import { AiLoop } from '../components/AiLoop';
import { Logo } from '../components/Logo';
import { FitPlayground } from '../components/landing/FitPlayground';
import { LiveSyncDemo } from '../components/landing/LiveSyncDemo';
import { OfferMath } from '../components/landing/OfferMath';
import { StageStory } from '../components/landing/StageStory';
import { Faq } from '../components/landing/Faq';

const REPO_URL = 'https://github.com/SuparnaAishee/jobtracker';

/** Signs in to the shared demo account and opens the dashboard. */
function useDemoSignIn() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  const start = async () => {
    setState('busy');
    try {
      await login(DEMO_EMAIL, DEMO_PASSWORD);
      navigate('/dashboard');
    } catch {
      setState('error');
    }
  };
  return { state, start };
}

export function LandingPage() {
  const { token } = useAuth();
  const demo = useDemoSignIn();
  const authed = !!token;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ink-50 text-ink-900 transition-colors dark:bg-ink-950 dark:text-ink-100">
      <Header authed={authed} demo={demo} />
      <main>
        <Hero authed={authed} demo={demo} />
        <StageStory />
        <AiLoop />
        <FitPlayground />
        <LiveSyncDemo />
        <FeatureExplorer />
        <OfferMath />
        <Faq />
        <ClosingCta authed={authed} demo={demo} />
      </main>
      <Footer />
    </div>
  );
}

type Demo = ReturnType<typeof useDemoSignIn>;

function DemoButton({ demo, className = '' }: { demo: Demo; className?: string }) {
  return (
    <button type="button" onClick={demo.start} disabled={demo.state === 'busy'} className={`btn-primary ${className}`}>
      {demo.state === 'busy' ? 'Opening the demo…' : 'Try the live demo'}
    </button>
  );
}

function Header({ authed, demo }: { authed: boolean; demo: Demo }) {
  return (
    <header className="sticky top-0 z-30 border-b border-transparent bg-ink-50/85 backdrop-blur-md transition-colors dark:bg-ink-950/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-10">
          <Logo />
          <nav aria-label="Sections" className="hidden items-center gap-7 text-sm text-ink-600 dark:text-ink-400 md:flex">
            <a href="#how-it-works" className="hover:text-ink-900 dark:hover:text-ink-100">How it works</a>
            <a href="#features" className="hover:text-ink-900 dark:hover:text-ink-100">Features</a>
            <a href="#faq" className="hover:text-ink-900 dark:hover:text-ink-100">FAQ</a>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-ink-900 dark:hover:text-ink-100">Source code</a>
          </nav>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {authed ? (
            <Link to="/dashboard" className="btn-primary">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden px-2 text-sm font-medium text-ink-700 hover:text-ink-900 dark:text-ink-300 dark:hover:text-ink-50 sm:block">
                Sign in
              </Link>
              <DemoButton demo={demo} />
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Hero({ authed, demo }: { authed: boolean; demo: Demo }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-20 pt-12 sm:pt-20 lg:grid-cols-[5fr_7fr] lg:gap-14 lg:pb-28">
      <div className="animate-slide-up">
        <h1 className="font-display text-[3.25rem] font-semibold leading-[0.95] tracking-[-0.022em] text-ink-900 sm:text-7xl lg:text-[4.25rem] xl:text-[4.75rem] dark:text-ink-50">
          Run your job search like a pipeline.
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-600 dark:text-ink-400">
          Track every application from saved to signed. Score your fit against the job post, draft the
          cover letter, and rehearse the interview with an AI coach that has read your resume.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          {authed ? (
            <Link to="/dashboard" className="btn-primary px-5 py-2.5 text-base">
              Open your dashboard
            </Link>
          ) : (
            <>
              <DemoButton demo={demo} className="px-5 py-2.5 text-base" />
              <Link to="/register" className="btn-ghost px-5 py-2.5 text-base">
                Create an account
              </Link>
            </>
          )}
        </div>
        {!authed && (
          <p className="mt-4 text-sm text-ink-500 dark:text-ink-400" role={demo.state === 'error' ? 'alert' : undefined}>
            {demo.state === 'error'
              ? 'The demo account could not be opened. Check that the API is running, then try again.'
              : 'The demo opens a sample account with a full pipeline. No sign-up needed.'}
          </p>
        )}
      </div>

      <div className="relative animate-slide-up lg:pl-6">
        <img
          src="/images/hero-laptop.webp"
          alt="A person at a desk working on a laptop that shows a project board"
          width={1400}
          height={934}
          fetchPriority="high"
          className="aspect-[4/3] w-full rounded-3xl object-cover object-[30%_center] sm:aspect-[16/11]"
        />
        <div className="relative -mt-24 px-3 sm:-mt-32 sm:px-0 lg:-ml-16 lg:mr-8">
          <PipelineToy />
        </div>
      </div>
    </section>
  );
}

function ClosingCta({ authed, demo }: { authed: boolean; demo: Demo }) {
  return (
    <section className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-accent-700 px-8 py-14 text-white sm:px-14 sm:py-16 dark:bg-accent-900">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-4xl font-semibold leading-[1.02] sm:text-5xl">See it with real data.</h2>
            <p className="mt-4 text-base leading-relaxed text-accent-100/90">
              The demo account has applications at every stage of the pipeline and the analytics to
              go with them. Open it, move things around, and try the AI assistant on a real job post.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {authed ? (
              <Link to="/dashboard" className="inline-flex items-center rounded-lg bg-white px-5 py-2.5 text-base font-medium text-accent-800 hover:bg-accent-50">
                Open dashboard
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={demo.start}
                  disabled={demo.state === 'busy'}
                  className="inline-flex items-center rounded-lg bg-marigold-400 px-5 py-2.5 text-base font-medium text-ink-950 transition-colors hover:bg-marigold-300 disabled:opacity-70"
                >
                  {demo.state === 'busy' ? 'Opening the demo…' : 'Try the live demo'}
                </button>
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-lg px-5 py-2.5 text-base font-medium text-white ring-1 ring-inset ring-white/30 hover:bg-white/10"
                >
                  Create an account
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-ink-200/80 dark:border-ink-800">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Logo size="sm" />
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">Open source and self-hostable. A 2026 portfolio project.</p>
          <p className="mt-1 text-xs text-ink-400 dark:text-ink-500">
            Photos from{' '}
            <a href="https://unsplash.com/license" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink-600 dark:hover:text-ink-300">
              Unsplash
            </a>
            .
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-6 text-sm text-ink-600 dark:text-ink-400">
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-ink-900 dark:hover:text-ink-100">Source code</a>
          <Link to="/login" className="hover:text-ink-900 dark:hover:text-ink-100">Sign in</Link>
          <Link to="/register" className="hover:text-ink-900 dark:hover:text-ink-100">Create an account</Link>
        </nav>
      </div>
    </footer>
  );
}
