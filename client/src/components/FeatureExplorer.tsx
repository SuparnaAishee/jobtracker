import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { StatusHex, companyHue } from '../lib/statusColors';
import { ApplicationStatus } from '../types';

/**
 * Landing "What's inside" section: a tab list of features, each with a small
 * working demo instead of a paragraph of copy.
 */

interface Feature {
  id: string;
  name: string;
  line: string;
  icon: ReactNode;
  demo: () => ReactNode;
}

const FEATURES: Feature[] = [
  { id: 'pipeline', name: 'Pipeline', line: 'Every application, filterable.', icon: <IconRows />, demo: () => <PipelineDemo /> },
  { id: 'fit', name: 'Fit score', line: 'See your match before applying.', icon: <IconTarget />, demo: () => <FitDemo /> },
  { id: 'letter', name: 'Cover letters', line: 'Drafted in your tone.', icon: <IconPen />, demo: () => <LetterDemo /> },
  { id: 'prep', name: 'Interview practice', line: 'Answer, get scored, improve.', icon: <IconMic />, demo: () => <PrepDemo /> },
  { id: 'analytics', name: 'Analytics', line: 'Find where the funnel leaks.', icon: <IconChart />, demo: () => <AnalyticsDemo /> },
  { id: 'public', name: 'Public profile', line: 'Share progress, not details.', icon: <IconShare />, demo: () => <PublicDemo /> }
];

const TOUR_MS = 6000;
const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Animate a number toward `target` (eased), or jump straight there under reduced motion. */
function useCountUp(target: number, ms = 600) {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (reducedMotion()) {
      setValue(target);
      return;
    }
    const start = performance.now();
    const origin = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = Math.round(origin + (target - origin) * eased);
      setValue(v);
      from.current = v;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

export function FeatureExplorer() {
  const [active, setActive] = useState(0);
  // Auto-tour steps through the features until the visitor interacts.
  const [touring, setTouring] = useState(() => !reducedMotion());
  const [paused, setPaused] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stopTour = () => setTouring(false);

  const onKey = (e: KeyboardEvent) => {
    const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!delta) return;
    e.preventDefault();
    stopTour();
    const next = (active + delta + FEATURES.length) % FEATURES.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const f = FEATURES[active];

  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
      <div className="mb-10 max-w-2xl" data-reveal>
        <h2 className="text-balance text-3xl font-semibold tracking-tight text-ink-900 sm:text-[2.75rem] sm:leading-[1.05] dark:text-ink-50">
          Everything a serious job search needs, in one place.
        </h2>
        <p className="mt-3 text-base text-ink-600 dark:text-ink-400">Pick a feature and try it.</p>
      </div>

      <div
        className="grid gap-4 lg:grid-cols-[17rem_1fr]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          role="tablist"
          aria-label="Features"
          aria-orientation="vertical"
          onKeyDown={onKey}
          className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0"
        >
          {FEATURES.map((item, i) => {
            const on = i === active;
            return (
              <button
                key={item.id}
                ref={(el) => (tabs.current[i] = el)}
                role="tab"
                data-reveal
                id={`feat-tab-${item.id}`}
                aria-selected={on}
                aria-controls={`feat-panel-${item.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => {
                  stopTour();
                  setActive(i);
                }}
                className={`group relative flex shrink-0 items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-left transition-colors lg:py-3 ${
                  on
                    ? 'bg-white shadow-soft ring-1 ring-ink-200 dark:bg-ink-900 dark:ring-ink-800'
                    : 'hover:bg-white/60 dark:hover:bg-ink-900/50'
                }`}
              >
                <span
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    on
                      ? 'bg-accent-600 text-white dark:bg-accent-500'
                      : 'bg-ink-100 text-ink-500 group-hover:text-ink-800 dark:bg-ink-850 dark:text-ink-400 dark:group-hover:text-ink-200'
                  }`}
                >
                  {item.icon}
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold ${on ? 'text-ink-900 dark:text-ink-50' : 'text-ink-700 dark:text-ink-300'}`}>
                    {item.name}
                  </span>
                  <span className="hidden text-xs text-ink-500 dark:text-ink-400 lg:block">{item.line}</span>
                </span>
                {on && touring && (
                  <span
                    key={active}
                    aria-hidden
                    className="tour-progress absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent-500"
                    style={{ animationDuration: `${TOUR_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                    onAnimationEnd={() => setActive((a) => (a + 1) % FEATURES.length)}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`feat-panel-${f.id}`}
          aria-labelledby={`feat-tab-${f.id}`}
          onPointerDown={stopTour}
          className="card relative min-h-[22rem] overflow-hidden p-6 sm:p-8"
        >
          <div aria-hidden className="float-slow pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent-500/15 blur-3xl" />
          <div aria-hidden className="float-slow pointer-events-none absolute -bottom-28 -left-20 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl [animation-delay:-4s]" />
          <p className="mb-6 text-sm text-ink-500 dark:text-ink-400 lg:hidden">{f.line}</p>
          <div key={f.id} className="panel-in relative">
            {f.demo()}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- demos */

function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-5 text-xs text-ink-400 dark:text-ink-500">{children}</p>;
}

function Chip({ on, onClick, children, color }: { on: boolean; onClick: () => void; children: ReactNode; color?: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition-colors ${
        on
          ? 'bg-ink-900 text-white ring-ink-900 dark:bg-ink-100 dark:text-ink-900 dark:ring-ink-100'
          : 'bg-white text-ink-600 ring-ink-200 hover:ring-ink-300 dark:bg-ink-900 dark:text-ink-300 dark:ring-ink-700'
      }`}
    >
      {color && <span className="h-2 w-2 rounded-full" style={{ background: color }} />}
      {children}
    </button>
  );
}

const S = ApplicationStatus;
const ROWS = [
  { co: 'Stripe', pos: 'Backend Engineer', s: S.Interviewing },
  { co: 'Linear', pos: 'Platform Engineer', s: S.Offer },
  { co: 'Notion', pos: 'API Engineer', s: S.Applied },
  { co: 'Figma', pos: 'Full Stack Engineer', s: S.Applied },
  { co: 'Vercel', pos: 'Frontend Engineer', s: S.Interviewing },
  { co: 'Datadog', pos: 'Software Engineer', s: S.Rejected }
];
const LABEL: Partial<Record<ApplicationStatus, string>> = {
  [S.Applied]: 'Applied',
  [S.Interviewing]: 'Interviewing',
  [S.Offer]: 'Offer',
  [S.Rejected]: 'Rejected'
};

function PipelineDemo() {
  const [filter, setFilter] = useState<ApplicationStatus | null>(null);
  const rows = ROWS.filter((r) => filter === null || r.s === filter);
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Chip on={filter === null} onClick={() => setFilter(null)}>All {ROWS.length}</Chip>
        {[S.Applied, S.Interviewing, S.Offer, S.Rejected].map((s) => (
          <Chip key={s} on={filter === s} onClick={() => setFilter(filter === s ? null : s)} color={StatusHex[s]}>
            {LABEL[s]} {ROWS.filter((r) => r.s === s).length}
          </Chip>
        ))}
      </div>
      <ul className="divide-y divide-ink-100 rounded-xl border border-ink-100 dark:divide-ink-800 dark:border-ink-800">
        {rows.map((r, i) => {
          const hue = companyHue(r.co);
          return (
            <li
              key={`${filter}-${r.co}`}
              className="row-in flex items-center gap-3 px-4 py-2.5"
              style={{ animationDelay: `${i * 55}ms` }}
            >
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold"
                style={{ background: `hsl(${hue} 70% 50% / 0.14)`, color: `hsl(${hue} 60% 42%)` }}
              >
                {r.co[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink-900 dark:text-ink-100">{r.co}</span>
                <span className="block truncate text-xs text-ink-500">{r.pos}</span>
              </span>
              <span className="flex items-center gap-1.5 text-xs text-ink-600 dark:text-ink-300">
                <span className="h-2 w-2 rounded-full" style={{ background: StatusHex[r.s] }} />
                {LABEL[r.s]}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const SKILLS = ['C#', '.NET', 'PostgreSQL', 'Docker', 'Kubernetes', 'SignalR', 'AWS', 'React'];

function FitDemo() {
  const [have, setHave] = useState<Set<string>>(new Set(['C#', '.NET', 'PostgreSQL', 'Docker', 'React']));
  const score = Math.round((have.size / SKILLS.length) * 100);
  const missing = SKILLS.filter((s) => !have.has(s));
  const shown = useCountUp(score);
  const tone = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#f43f5e';
  const toggle = (s: string) =>
    setHave((prev) => {
      const n = new Set(prev);
      n.has(s) ? n.delete(s) : n.add(s);
      return n;
    });
  const R = 46;
  const C = 2 * Math.PI * R;

  return (
    <div className="grid items-center gap-8 sm:grid-cols-[auto_1fr]">
      <div className="relative mx-auto h-36 w-36">
        <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="55" cy="55" r={R} fill="none" strokeWidth="10" className="stroke-ink-100 dark:stroke-ink-800" />
          <circle
            cx="55"
            cy="55"
            r={R}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            stroke={tone}
            strokeDasharray={C}
            strokeDashoffset={C * (1 - score / 100)}
            className="transition-[stroke-dashoffset,stroke] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" aria-live="polite">
          <span className="text-3xl font-semibold tabular-nums text-ink-900 dark:text-ink-50">{shown}</span>
          <span className="text-xs text-ink-500">fit score</span>
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-ink-800 dark:text-ink-200">The job asks for. Tick what your resume has:</p>
        <div className="flex flex-wrap gap-2">
          {SKILLS.map((s) => (
            <Chip key={s} on={have.has(s)} onClick={() => toggle(s)}>
              {have.has(s) ? '✓ ' : ''}
              {s}
            </Chip>
          ))}
        </div>
        <p className="mt-4 text-xs text-ink-500 dark:text-ink-400">
          {missing.length === 0 ? (
            'Nothing missing. Send it.'
          ) : (
            <>
              Add to your resume: <span className="font-medium text-rose-600 dark:text-rose-400">{missing.join(', ')}</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

const TONES = {
  Formal:
    'Dear Hiring Team, I am writing to apply for the Backend Engineer role. Over four years I have built and scaled payment APIs in C# and PostgreSQL, most recently cutting p95 latency by 40%.',
  Warm:
    "Hi Stripe team! Your Backend Engineer posting felt like it was written for me. I've spent four years building payment APIs I'm proud of, and the one I'm proudest of got 40% faster on my watch.",
  Direct:
    'Backend Engineer, Stripe. Four years shipping C# payment APIs. Cut p95 latency 40%. I want to do the same for your ledger.'
};

function LetterDemo() {
  const [tone, setTone] = useState<keyof typeof TONES>('Formal');
  const text = TONES[tone];
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (reducedMotion()) {
      setTyped(text.length);
      return;
    }
    setTyped(0);
    const id = setInterval(() => setTyped((n) => (n >= text.length ? n : n + 2)), 16);
    return () => clearInterval(id);
  }, [text]);
  const done = typed >= text.length;
  return (
    <div>
      <div className="mb-5 inline-flex rounded-lg bg-ink-100 p-1 dark:bg-ink-850" role="radiogroup" aria-label="Tone">
        {(Object.keys(TONES) as (keyof typeof TONES)[]).map((t) => (
          <button
            key={t}
            role="radio"
            aria-checked={tone === t}
            onClick={() => setTone(t)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
              tone === t
                ? 'bg-white text-ink-900 shadow-soft dark:bg-ink-700 dark:text-ink-50'
                : 'text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-ink-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="relative rounded-xl border border-ink-100 bg-ink-50/60 p-5 dark:border-ink-800 dark:bg-ink-950/50">
        {/* Reserve the full height so the card doesn't grow while typing */}
        <p className="relative font-serif text-[15px] leading-7 text-ink-800 dark:text-ink-200">
          <span className="invisible" aria-hidden>{text}</span>
          <span className={`absolute inset-0 ${done ? '' : 'caret'}`} aria-live="polite">
            {text.slice(0, typed)}
          </span>
        </p>
        <div className="mt-4 space-y-2" aria-hidden>
          <div className="h-2 w-full rounded-full bg-ink-200/70 dark:bg-ink-800" />
          <div className="h-2 w-11/12 rounded-full bg-ink-200/70 dark:bg-ink-800" />
          <div className="h-2 w-2/3 rounded-full bg-ink-200/70 dark:bg-ink-800" />
        </div>
      </div>
      <Hint>Same resume, same job. Only the tone changes.</Hint>
    </div>
  );
}

const QUESTIONS = [
  { q: 'Tell me about a time you reduced production incidents.', kind: 'Behavioral', score: 78, good: 'Clear STAR structure', fix: 'Quantify the impact' },
  { q: 'How would you debug an EF Core query that got 10× slower?', kind: 'Technical', score: 64, good: 'Checked the query plan', fix: 'Mention missing indexes' },
  { q: 'Design a tracker used by a million job seekers.', kind: 'System design', score: 85, good: 'Sensible data model', fix: 'Discuss caching trade-offs' }
];

function PrepDemo() {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const q = QUESTIONS[i];
  const tone = q.score >= 75 ? '#10b981' : '#f59e0b';
  const score = useCountUp(shown ? q.score : 0, 700);
  return (
    <div>
      <div className="relative rounded-xl border border-ink-200 bg-white p-6 dark:border-ink-700 dark:bg-ink-900">
        <span className="text-xs font-medium text-accent-600 dark:text-accent-400">{q.kind}</span>
        <p className="mt-1 text-lg font-medium leading-snug text-ink-900 dark:text-ink-50">{q.q}</p>

        <div className={`grid transition-all duration-300 ${shown ? 'mt-5 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
          <div className="overflow-hidden">
            <div className="flex items-center gap-5 border-t border-ink-100 pt-5 dark:border-ink-800">
              <span className="text-4xl font-semibold tabular-nums" style={{ color: tone }}>
                {score}
              </span>
              <ul className="space-y-1 text-sm">
                <li className="text-emerald-700 dark:text-emerald-400">+ {q.good}</li>
                <li className="text-rose-600 dark:text-rose-400">− {q.fix}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        {!shown ? (
          <button onClick={() => setShown(true)} className="btn-primary">
            Grade my answer
          </button>
        ) : (
          <button
            onClick={() => {
              setShown(false);
              setI((i + 1) % QUESTIONS.length);
            }}
            className="btn-ghost"
          >
            Next question
          </button>
        )}
        <span className="text-xs tabular-nums text-ink-400">
          {i + 1} / {QUESTIONS.length}
        </span>
      </div>
    </div>
  );
}

const WEEKS = [
  { w: 'Oct 6', apps: 3, ints: 0 },
  { w: 'Oct 13', apps: 6, ints: 1 },
  { w: 'Oct 20', apps: 4, ints: 2 },
  { w: 'Oct 27', apps: 8, ints: 1 },
  { w: 'Nov 3', apps: 5, ints: 3 },
  { w: 'Nov 10', apps: 9, ints: 2 },
  { w: 'Nov 17', apps: 7, ints: 4 },
  { w: 'Nov 24', apps: 10, ints: 3 }
];

function AnalyticsDemo() {
  const [series, setSeries] = useState<'apps' | 'ints'>('apps');
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...WEEKS.map((w) => w[series]));
  const color = series === 'apps' ? StatusHex[S.Applied] : StatusHex[S.Interviewing];
  const total = WEEKS.reduce((n, w) => n + w[series], 0);
  const headline = useCountUp(hover === null ? total : WEEKS[hover][series], 350);
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-3xl font-semibold tabular-nums text-ink-900 dark:text-ink-50">
            {headline}
          </span>
          <span className="ml-2 text-sm text-ink-500">
            {series === 'apps' ? 'applications' : 'interviews'} {hover === null ? 'in 8 weeks' : `week of ${WEEKS[hover].w}`}
          </span>
        </div>
        <div className="flex gap-2">
          <Chip on={series === 'apps'} onClick={() => setSeries('apps')} color={StatusHex[S.Applied]}>Applications</Chip>
          <Chip on={series === 'ints'} onClick={() => setSeries('ints')} color={StatusHex[S.Interviewing]}>Interviews</Chip>
        </div>
      </div>
      <div className="flex h-40 items-end gap-2" onMouseLeave={() => setHover(null)}>
        {WEEKS.map((w, i) => (
          <button
            key={w.w}
            style={{ animationDelay: `${i * 60}ms` }}
            className="bar-grow flex h-full flex-1 flex-col justify-end"
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            aria-label={`Week of ${w.w}: ${w[series]}`}
          >
            <span
              className="block w-full rounded-t-md transition-all duration-500 ease-out"
              style={{
                height: `${Math.max(4, (w[series] / max) * 100)}%`,
                background: color,
                opacity: hover === null || hover === i ? 1 : 0.35
              }}
            />
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-2 text-[10px] text-ink-400">
        {WEEKS.map((w) => (
          <span key={w.w} className="flex-1 text-center">{w.w}</span>
        ))}
      </div>
    </div>
  );
}

function PublicDemo() {
  const [on, setOn] = useState(true);
  return (
    <div className="grid items-center gap-8 sm:grid-cols-2">
      <div>
        <button
          role="switch"
          aria-checked={on}
          onClick={() => setOn(!on)}
          className="flex items-center gap-3 text-sm font-medium text-ink-800 dark:text-ink-200"
        >
          <span className={`relative h-6 w-11 rounded-full transition-colors ${on ? 'bg-accent-600' : 'bg-ink-300 dark:bg-ink-700'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
          </span>
          {on ? 'Profile is public' : 'Profile is private'}
        </button>
        <p className="mt-3 text-sm text-ink-500 dark:text-ink-400">
          Friends see your counts and funnel. Company names and notes always stay private.
        </p>
      </div>

      <div className={`rounded-xl border p-5 transition-all duration-300 ${on ? 'border-ink-200 bg-white dark:border-ink-700 dark:bg-ink-900' : 'border-dashed border-ink-200 opacity-40 grayscale dark:border-ink-700'}`}>
        <div className="mb-4 flex items-center gap-2 text-xs text-ink-500">
          <span className={`h-2 w-2 rounded-full ${on ? 'bg-emerald-500' : 'bg-ink-400'}`} />
          jobtrackr.app/u/alex-hunts
        </div>
        {[
          { l: 'Applied', v: 24, c: StatusHex[S.Applied] },
          { l: 'Interviewing', v: 7, c: StatusHex[S.Interviewing] },
          { l: 'Offer', v: 2, c: StatusHex[S.Offer] }
        ].map((r) => (
          <div key={r.l} className="mb-2.5 last:mb-0">
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-ink-600 dark:text-ink-300">{r.l}</span>
              <span className="tabular-nums text-ink-900 dark:text-ink-100">{on ? r.v : '•'}</span>
            </div>
            <div className="h-1.5 rounded-full bg-ink-100 dark:bg-ink-800">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: on ? `${(r.v / 24) * 100}%` : '0%', background: r.c }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- icons */

const I = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);
function IconRows() { return <I><rect x="3" y="4" width="18" height="4" rx="1.5" /><rect x="3" y="10" width="18" height="4" rx="1.5" /><rect x="3" y="16" width="18" height="4" rx="1.5" /></I>; }
function IconTarget() { return <I><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></I>; }
function IconPen() { return <I><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></I>; }
function IconMic() { return <I><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></I>; }
function IconChart() { return <I><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></I>; }
function IconShare() { return <I><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.2 11 7.6-3.6M8.2 13l7.6 3.6" /></I>; }
