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
import { Reviews, usePublicReviews } from '../components/landing/Reviews';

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
  const reviews = usePublicReviews();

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
        <Reviews data={reviews} />
        <Faq />
        <ClosingCta authed={authed} demo={demo} />
      </main>
      <Footer authed={authed} />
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
            <a href="#reviews" className="hover:text-ink-900 dark:hover:text-ink-100">Reviews</a>
            <a href="#faq" className="hover:text-ink-900 dark:hover:text-ink-100">FAQ</a>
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

const FOOTER_COLUMNS: { title: string; links: { label: string; href: string; external?: boolean; route?: boolean }[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'Pipeline board', href: '#stages' },
      { label: 'AI fit check', href: '#fit-check' },
      { label: 'Live sync', href: '#live-sync' },
      { label: 'Offer maths', href: '#offer-math' },
      { label: 'All features', href: '#features' }
    ]
  },
  {
    title: 'Resources',
    links: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Write a review', href: '/review', route: true },
      { label: 'FAQ', href: '#faq' },
      { label: 'Source code', href: REPO_URL, external: true },
      { label: 'Report an issue', href: `${REPO_URL}/issues`, external: true }
    ]
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', href: '/login', route: true },
      { label: 'Create an account', href: '/register', route: true }
    ]
  }
];

function Footer({ authed }: { authed: boolean }) {
  const linkClass = 'text-sm text-ink-400 transition-colors hover:text-white';
  return (
    <footer className="bg-ink-950 text-ink-400 dark:border-t dark:border-white/10">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-12 pt-16 lg:grid-cols-[1.3fr_2fr]">
        <div className="max-w-sm">
          <Logo inverted />
          <p className="mt-4 text-[15px] leading-relaxed text-ink-400">
            One workspace for the whole job search: track every application, check your fit against
            each job post, and practice the interview before it happens.
          </p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {FOOTER_COLUMNS.filter((c) => !(authed && c.title === 'Account')).map((col) => (
            <div key={col.title}>
              <h2 className="font-sans text-sm font-semibold tracking-normal text-white">{col.title}</h2>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.route ? (
                      <Link to={l.href} className={linkClass}>
                        {l.label}
                      </Link>
                    ) : (
                      <a
                        href={l.href}
                        className={linkClass}
                        {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                      >
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} JobTrackr. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="JobTrackr on GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-ink-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
