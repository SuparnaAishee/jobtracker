import { useMemo, useState } from 'react';

/**
 * Landing section: a hands-on preview of the fit check. Visitors toggle skills
 * on a sample resume and watch the score, strengths and gaps recompute against
 * a sample job post. The real check runs on Gemini; this is a weighted match.
 */

type Skill = { name: string; weight: number; required: boolean };

const JOB: Skill[] = [
  { name: 'C# / .NET', weight: 18, required: true },
  { name: 'PostgreSQL', weight: 14, required: true },
  { name: 'REST API design', weight: 14, required: true },
  { name: 'Docker', weight: 10, required: true },
  { name: 'Automated testing', weight: 10, required: true },
  { name: 'CI/CD', weight: 8, required: false },
  { name: 'Kubernetes', weight: 8, required: false },
  { name: 'Redis', weight: 6, required: false },
  { name: 'Message queues', weight: 6, required: false },
  { name: 'React', weight: 6, required: false }
];

const EXTRA = ['Python', 'Figma', 'Go'];

const START = new Set(['C# / .NET', 'PostgreSQL', 'REST API design', 'Docker', 'React', 'Python']);

const TOTAL = JOB.reduce((s, k) => s + k.weight, 0);

function verdict(score: number) {
  if (score >= 80) return { label: 'Strong match', tone: 'text-accent-700 dark:text-accent-300' };
  if (score >= 60) return { label: 'Good match', tone: 'text-accent-700 dark:text-accent-300' };
  if (score >= 40) return { label: 'Partial match', tone: 'text-marigold-700 dark:text-marigold-400' };
  return { label: 'Weak match', tone: 'text-rose-600 dark:text-rose-400' };
}

export function FitPlayground() {
  const [have, setHave] = useState<Set<string>>(() => new Set(START));

  const toggle = (name: string) =>
    setHave((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const { score, strengths, gaps, missingRequired } = useMemo(() => {
    const matched = JOB.filter((s) => have.has(s.name));
    const raw = Math.round((matched.reduce((s, k) => s + k.weight, 0) / TOTAL) * 100);
    const missingRequired = JOB.filter((s) => s.required && !have.has(s.name));
    // A missing must-have caps the score, the way a recruiter would read it.
    const score = missingRequired.length ? Math.min(raw, 74 - missingRequired.length * 8) : raw;
    return {
      score: Math.max(0, score),
      strengths: matched,
      gaps: JOB.filter((s) => !have.has(s.name)),
      missingRequired
    };
  }, [have]);

  const v = verdict(score);
  const R = 54;
  const C = 2 * Math.PI * R;

  return (
    <section id="fit-check" aria-labelledby="fit-title" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-24">
      <div className="max-w-2xl" data-reveal>
        <h2 id="fit-title" className="text-3xl font-semibold text-ink-900 sm:text-[2.75rem] sm:leading-[1.05] dark:text-ink-50">
          Know your odds before you apply.
        </h2>
        <p className="mt-4 text-lg text-ink-600 dark:text-ink-400">
          Switch skills on and off on this sample resume. The fit score, strengths and gaps update the
          way they do in the AI assistant.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.15fr_1fr]" data-reveal>
        {/* Left: job post + resume */}
        <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white dark:border-ink-800 dark:bg-ink-900">
          <div className="border-b border-ink-200/80 p-6 dark:border-ink-800">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink-900 font-display text-sm font-semibold text-white dark:bg-ink-100 dark:text-ink-900">
                N
              </span>
              <div>
                <p className="font-medium text-ink-900 dark:text-ink-50">Backend Engineer, Northwind Payments</p>
                <p className="text-sm text-ink-500 dark:text-ink-400">Sample job post. Remote, full time.</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-600 dark:text-ink-400">
              You'll build the APIs behind our payouts platform in C# and PostgreSQL, ship in Docker, and
              own your code from tests to production.
            </p>
          </div>

          <fieldset className="p-6">
            <legend className="float-left w-full text-sm font-medium text-ink-900 dark:text-ink-50">Skills on your resume</legend>
            <p className="clear-left pt-1 text-sm text-ink-500 dark:text-ink-400">
              Must-haves from the job post are marked with a dot.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[...JOB.map((s) => s.name), ...EXTRA].map((name) => {
                const on = have.has(name);
                const req = JOB.find((s) => s.name === name)?.required;
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(name)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                      on
                        ? 'border-accent-600 bg-accent-600 text-white dark:border-accent-500 dark:bg-accent-500'
                        : 'border-ink-200 bg-white text-ink-600 hover:border-ink-300 hover:text-ink-900 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 dark:hover:border-ink-600'
                    }`}
                  >
                    {req && (
                      <span
                        aria-label="must-have"
                        className={`h-1.5 w-1.5 rounded-full ${on ? 'bg-marigold-300' : 'bg-marigold-500'}`}
                      />
                    )}
                    {name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Right: result */}
        <div className="rounded-2xl border border-ink-200/80 bg-white p-6 dark:border-ink-800 dark:bg-ink-900" aria-live="polite">
          <div className="flex items-center gap-6">
            <svg viewBox="0 0 128 128" className="h-32 w-32 shrink-0 -rotate-90" aria-hidden>
              <circle cx="64" cy="64" r={R} fill="none" strokeWidth="10" className="stroke-ink-100 dark:stroke-ink-800" />
              <circle
                cx="64"
                cy="64"
                r={R}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - score / 100)}
                className={`transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none ${
                  score >= 60 ? 'stroke-accent-500' : score >= 40 ? 'stroke-marigold-500' : 'stroke-rose-500'
                }`}
              />
            </svg>
            <div>
              <p className="font-display text-6xl font-semibold tabular-nums text-ink-900 dark:text-ink-50">{score}</p>
              <p className={`mt-1 text-sm font-medium ${v.tone}`}>{v.label}</p>
            </div>
          </div>

          {missingRequired.length > 0 && (
            <p className="mt-5 rounded-lg bg-marigold-100 px-3 py-2 text-sm text-marigold-700 dark:bg-marigold-500/10 dark:text-marigold-300">
              Missing {missingRequired.length === 1 ? 'a must-have' : `${missingRequired.length} must-haves`}:{' '}
              {missingRequired.map((s) => s.name).join(', ')}. That caps the score.
            </p>
          )}

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-ink-900 dark:text-ink-50">You'd shine on</p>
              <ul className="mt-2 space-y-1.5 text-sm text-ink-600 dark:text-ink-400">
                {strengths.length === 0 && <li>Nothing yet. Switch on a skill.</li>}
                {strengths.slice(0, 5).map((s) => (
                  <li key={s.name} className="flex items-center gap-2">
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-accent-600 dark:text-accent-400" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                      <path d="m3 8.5 3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-ink-900 dark:text-ink-50">Gaps to address</p>
              <ul className="mt-2 space-y-1.5 text-sm text-ink-600 dark:text-ink-400">
                {gaps.length === 0 && <li>None. Apply with confidence.</li>}
                {gaps.slice(0, 5).map((s) => (
                  <li key={s.name} className="flex items-center gap-2">
                    <span className="h-px w-3 shrink-0 bg-ink-400" aria-hidden />
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-8 border-t border-ink-200/80 pt-4 text-xs leading-relaxed text-ink-500 dark:border-ink-800 dark:text-ink-400">
            A simplified preview. In the app, Gemini reads your full resume and the whole job post, then
            suggests keywords to add. One more click drafts a cover letter for the same role.
          </p>
        </div>
      </div>
    </section>
  );
}
