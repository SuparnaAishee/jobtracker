import { useState } from 'react';

/**
 * Landing section: the job search as three real-world moments. Picking a stage
 * swaps the photo and shows what JobTrackr does at that point.
 */

const STAGES = [
  {
    id: 'search',
    title: 'Find and save roles',
    body: 'Save every role you’re considering in one pipeline: company, salary, location and the job post itself. Import your old spreadsheet as a CSV.',
    feature: 'Pipeline',
    img: '/images/stage-search.webp',
    alt: 'A smiling woman working on a laptop at a bright desk',
    position: 'center 35%'
  },
  {
    id: 'interview',
    title: 'Prepare and interview',
    body: 'Get the questions this role is likely to ask, practice your answers, and get a score with specific feedback before the real call.',
    feature: 'Interview prep',
    img: '/images/stage-interview.webp',
    alt: 'A woman in a blazer on a video call at a long wooden table',
    position: 'center 40%'
  },
  {
    id: 'offer',
    title: 'Sign the offer',
    body: 'Track every offer to the finish line, and see on the analytics page which stages got you there, so the next search goes faster.',
    feature: 'Analytics',
    img: '/images/stage-offer.webp',
    alt: 'Two women shaking hands across an office desk after an interview',
    position: 'center 45%'
  }
];

export function StageStory() {
  const [active, setActive] = useState(0);
  const stage = STAGES[active];

  return (
    <section id="stages" aria-labelledby="story-title" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-24">
      <div className="max-w-2xl" data-reveal>
        <h2 id="story-title" className="text-3xl font-semibold text-ink-900 sm:text-[2.75rem] sm:leading-[1.05] dark:text-ink-50">
          From first search to signed offer.
        </h2>
        <p className="mt-4 text-lg text-ink-600 dark:text-ink-400">
          A job search has three hard parts. JobTrackr has a tool for each.
        </p>
      </div>

      <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-[1fr_1.45fr]" data-reveal>
        <ol className="flex flex-col gap-3" aria-label="Stages">
          {STAGES.map((s, i) => {
            const on = i === active;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(i)}
                  className={`group w-full rounded-2xl border p-5 text-left transition-colors ${
                    on
                      ? 'border-accent-500 bg-white shadow-lift dark:border-accent-500/70 dark:bg-ink-900'
                      : 'border-ink-200/80 bg-transparent hover:border-ink-300 hover:bg-white dark:border-ink-800 dark:hover:border-ink-700 dark:hover:bg-ink-900/60'
                  }`}
                >
                  <span className="flex items-baseline gap-3">
                    <span
                      className={`font-display text-sm font-semibold tabular-nums ${
                        on ? 'text-accent-600 dark:text-accent-400' : 'text-ink-400 dark:text-ink-500'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="text-lg font-medium text-ink-900 dark:text-ink-50">{s.title}</span>
                  </span>
                  <span
                    className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                      on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <span className="overflow-hidden">
                      <span className="block pl-6 pt-2 text-[15px] leading-relaxed text-ink-600 dark:text-ink-400">{s.body}</span>
                      <span className="mt-3 block pl-6 text-sm font-medium text-accent-700 dark:text-accent-300">
                        In the app: {s.feature}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="relative min-h-[320px] overflow-hidden rounded-3xl bg-ink-200 dark:bg-ink-800">
          {STAGES.map((s, i) => (
            <img
              key={s.id}
              src={s.img}
              alt={i === active ? s.alt : ''}
              aria-hidden={i !== active}
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${
                i === active ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ objectPosition: s.position }}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/70 to-transparent p-6 pt-20">
            <p className="font-display text-2xl font-semibold text-white">{stage.title}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
