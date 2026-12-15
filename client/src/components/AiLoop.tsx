import { useEffect, useState, type ReactNode } from 'react';
import { useInView } from './Reveal';

/**
 * Landing AI section: the four AI helpers drawn as one loop. An orb travels
 * the ring from step to step; the centre plays a small animated scene for the
 * active step. Clicking a step jumps to it and stops the auto-advance.
 */

const STEP_MS = 4200;

interface Step {
  name: string;
  line: string;
  color: string;
  scene: () => ReactNode;
}

const STEPS: Step[] = [
  { name: 'Check your fit', line: 'Score your resume against the job.', color: '#10b981', scene: () => <FitScene /> },
  { name: 'Write the letter', line: 'A cover letter in your voice.', color: '#3b82f6', scene: () => <LetterScene /> },
  { name: 'Predict questions', line: 'What they will likely ask.', color: '#f59e0b', scene: () => <QuestionsScene /> },
  { name: 'Practice answers', line: 'Get scored, then improve.', color: '#8b5cf6', scene: () => <PracticeScene /> }
];

// Node positions on the ring: top, right, bottom, left.
const NODE_POS = [
  'left-1/2 top-0 -translate-x-1/2 -translate-y-1/2',
  'right-0 top-1/2 translate-x-1/2 -translate-y-1/2',
  'left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2',
  'left-0 top-1/2 -translate-x-1/2 -translate-y-1/2'
];

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function AiLoop() {
  const [active, setActive] = useState(0);
  // Total quarter-turns travelled, so the orb always moves forward around the ring.
  const [turns, setTurns] = useState(0);
  const [auto, setAuto] = useState(() => !reducedMotion());
  // Don't start cycling until the visitor can actually see the loop.
  const [ref, inView] = useInView<HTMLElement>(0.35);

  const goTo = (i: number) => {
    setTurns((t) => t + ((i - active + STEPS.length) % STEPS.length));
    setActive(i);
  };

  useEffect(() => {
    if (!auto || !inView) return;
    const id = setTimeout(() => goTo((active + 1) % STEPS.length), STEP_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, active, inView]);

  const step = STEPS[active];

  return (
    <section ref={ref} id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-24">
      <div className="grid items-center gap-16 lg:grid-cols-2">
        <div className="max-w-md">
          <h2 data-reveal className="text-balance text-3xl font-semibold tracking-tight text-ink-900 sm:text-[2.75rem] sm:leading-[1.05] dark:text-ink-50">
            Four AI helpers. One loop.
          </h2>
          <p className="mt-3 text-base text-ink-600 dark:text-ink-400">
            Paste a job post. Your resume does the rest.
          </p>

          <ol className="mt-8 space-y-1">
            {STEPS.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.name} data-reveal>
                  <button
                    onClick={() => {
                      setAuto(false);
                      goTo(i);
                    }}
                    aria-current={on ? 'step' : undefined}
                    className={`flex w-full items-center gap-4 rounded-xl px-3 py-3 text-left transition-colors ${
                      on ? 'bg-white shadow-soft ring-1 ring-ink-200 dark:bg-ink-900 dark:ring-ink-800' : 'hover:bg-white/60 dark:hover:bg-ink-900/50'
                    }`}
                  >
                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-all duration-300"
                      style={
                        on
                          ? { background: s.color, color: 'white', boxShadow: `0 0 0 4px ${s.color}33` }
                          : { background: `${s.color}1a`, color: s.color }
                      }
                    >
                      {i + 1}
                    </span>
                    <span>
                      <span className={`block text-sm font-semibold ${on ? 'text-ink-900 dark:text-ink-50' : 'text-ink-700 dark:text-ink-300'}`}>
                        {s.name}
                      </span>
                      <span className="block text-xs text-ink-500 dark:text-ink-400">{s.line}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* The loop illustration */}
        <div data-reveal className="relative mx-auto aspect-square w-[min(100%-3rem,26rem)]">
          <div
            aria-hidden
            className="absolute inset-[-12%] rounded-full blur-3xl transition-colors duration-700"
            style={{ background: `radial-gradient(closest-side, ${step.color}26, transparent)` }}
          />

          {/* Ring */}
          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
            <circle cx="100" cy="100" r="99" fill="none" strokeWidth="1.2" strokeDasharray="2 5" className="stroke-ink-300 dark:stroke-ink-700" />
          </svg>

          {/* Orb — rides the ring by rotating its wrapper */}
          <div
            aria-hidden
            className="absolute inset-0 transition-transform duration-[1100ms] ease-[cubic-bezier(.6,0,.3,1)] motion-reduce:transition-none"
            style={{ transform: `rotate(${turns * 90}deg)` }}
          >
            <span
              className="absolute left-1/2 top-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-700"
              style={{ background: step.color, boxShadow: `0 0 0 6px ${step.color}33, 0 0 24px 4px ${step.color}` }}
            />
          </div>

          {/* Step nodes */}
          {STEPS.map((s, i) => (
            <button
              key={s.name}
              onClick={() => {
                setAuto(false);
                goTo(i);
              }}
              aria-label={s.name}
              className={`absolute ${NODE_POS[i]} inline-flex h-11 w-11 items-center justify-center rounded-full border bg-white text-sm font-semibold shadow-soft transition-all duration-300 hover:scale-110 dark:bg-ink-900 ${
                i === active ? 'scale-110' : ''
              }`}
              style={{ borderColor: i === active ? s.color : 'transparent', color: s.color }}
            >
              {i + 1}
            </button>
          ))}

          {/* Centre stage */}
          <div className="absolute inset-[17%] flex items-center justify-center rounded-full border border-ink-200 bg-white/90 shadow-lift backdrop-blur dark:border-ink-800 dark:bg-ink-900/90">
            <div key={active} className="panel-in flex w-[68%] flex-col items-center" aria-live="polite">
              {step.scene()}
              <span className="mt-3 text-center text-xs font-medium text-ink-600 dark:text-ink-300">{step.name}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- scenes */

const line = 'rounded-full bg-ink-200 dark:bg-ink-700';

/** A resume being scanned; matched skills light up, then the score lands. */
function FitScene() {
  return (
    <div className="relative w-full">
      <div className="relative overflow-hidden rounded-lg border border-ink-200 bg-white p-3 dark:border-ink-700 dark:bg-ink-950">
        <div className={`mb-2 h-2 w-1/2 ${line}`} />
        <div className={`mb-1.5 h-1.5 w-full ${line} opacity-60`} />
        <div className={`mb-3 h-1.5 w-4/5 ${line} opacity-60`} />
        <div className="flex flex-wrap gap-1">
          {['C#', 'SQL', 'Docker', 'K8s'].map((k, i) => (
            <span
              key={k}
              className="ai-chip rounded-full px-1.5 py-0.5 text-[9px] font-medium"
              style={{ animationDelay: `${500 + i * 220}ms`, ['--chip' as string]: i === 3 ? '#f43f5e' : '#10b981' }}
            >
              {k}
            </span>
          ))}
        </div>
        <span aria-hidden className="ai-scan absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-emerald-400/40 to-transparent" />
      </div>
      <span className="ai-pop absolute -right-3 -top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow-lift [animation-delay:1500ms]">
        82
      </span>
    </div>
  );
}

/** Lines of a letter writing themselves in. */
function LetterScene() {
  return (
    <div className="w-full rounded-lg border border-ink-200 bg-white p-3 dark:border-ink-700 dark:bg-ink-950">
      <div className="mb-2 h-2 w-2/5 rounded-full bg-blue-400/70" />
      {[100, 92, 96, 70, 88, 50].map((w, i) => (
        <div
          key={i}
          className={`grow-x mb-1.5 h-1.5 ${line}`}
          style={{ width: `${w}%`, animationDelay: `${200 + i * 260}ms` }}
        />
      ))}
      <div className="grow-x mt-2 h-2 w-1/4 rounded-full bg-blue-400/70" style={{ animationDelay: '1900ms' }} />
    </div>
  );
}

/** Question cards fanning out. */
function QuestionsScene() {
  const cards = [
    { r: -12, x: -18, t: 'Behavioral' },
    { r: 0, x: 0, t: 'Technical' },
    { r: 12, x: 18, t: 'Design' }
  ];
  return (
    <div className="relative h-24 w-full">
      {cards.map((c, i) => (
        <div
          key={c.t}
          className="ai-fan absolute left-1/2 top-1 w-[62%] rounded-lg border border-ink-200 bg-white p-2 shadow-soft dark:border-ink-700 dark:bg-ink-950"
          style={{
            ['--r' as string]: `${c.r}deg`,
            ['--x' as string]: `${c.x}px`,
            animationDelay: `${150 + i * 200}ms`,
            zIndex: i === 1 ? 2 : 1
          }}
        >
          <span className="text-[9px] font-semibold text-amber-600 dark:text-amber-400">{c.t}</span>
          <div className={`mt-1 h-1.5 w-full ${line}`} />
          <div className={`mt-1 h-1.5 w-3/5 ${line}`} />
          <span className="mt-1 block text-right text-[10px] font-semibold text-amber-500">?</span>
        </div>
      ))}
    </div>
  );
}

/** A gauge filling to the answer's score. */
function PracticeScene() {
  const R = 40;
  const half = Math.PI * R;
  return (
    <div className="flex w-full flex-col items-center">
      <svg viewBox="0 0 100 58" className="w-full" aria-hidden>
        <path d="M10 50 A40 40 0 0 1 90 50" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-ink-100 dark:stroke-ink-800" />
        <path
          d="M10 50 A40 40 0 0 1 90 50"
          fill="none"
          stroke="#8b5cf6"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={half}
          className="ai-gauge"
          style={{ ['--from' as string]: `${half}`, ['--to' as string]: `${half * (1 - 0.78)}` }}
        />
        <text x="50" y="48" textAnchor="middle" fontSize="18" fontWeight="600" className="fill-ink-900 dark:fill-ink-50">
          78
        </text>
      </svg>
      <div className="mt-1 flex gap-1.5">
        {['STAR', 'Clear', 'Impact'].map((t, i) => (
          <span
            key={t}
            className="ai-pop rounded-full bg-violet-500/10 px-1.5 py-0.5 text-[9px] font-medium text-violet-700 dark:text-violet-300"
            style={{ animationDelay: `${900 + i * 180}ms` }}
          >
            ✓ {t}
          </span>
        ))}
      </div>
    </div>
  );
}
