import { useState } from 'react';

const FAQ = [
  {
    q: 'Is it free?',
    a: 'Yes. JobTrackr is open source. Run it yourself with Docker, or use the demo account to look around first.'
  },
  {
    q: 'What does the AI actually see?',
    a: 'Only what you give it for that request: the job post you paste and the resume you pick. It goes to Google Gemini to score your fit, draft a cover letter, or generate and grade interview questions.'
  },
  {
    q: 'Will it invent experience I don’t have?',
    a: 'The resume rewrite is told never to invent technologies, certifications, metrics or job titles, and the fit check lists your gaps instead of hiding them. Still, read every draft before you send it.'
  },
  {
    q: 'Who can see my applications?',
    a: 'Only you. Every query is scoped to your account. If you turn on a public profile, it shows totals and rates only: no company names and no notes.'
  },
  {
    q: 'Can I bring my existing spreadsheet?',
    a: 'Yes. Import a CSV from the pipeline page and your applications land in the right stages.'
  },
  {
    q: 'Can I host it myself?',
    a: 'Yes. One docker compose command starts the API and the web app. You need a PostgreSQL database and a free Gemini API key.'
  }
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto grid max-w-6xl scroll-mt-20 gap-12 px-6 py-24 lg:grid-cols-[1fr_1.6fr]">
      <div data-reveal>
        <h2 id="faq-title" className="text-3xl font-semibold text-ink-900 sm:text-[2.75rem] sm:leading-[1.05] dark:text-ink-50">
          Questions, answered.
        </h2>
        <p className="mt-4 text-lg text-ink-600 dark:text-ink-400">Something else? The source is open, so the answer is in there.</p>
      </div>

      <ul className="divide-y divide-ink-200 border-y border-ink-200 dark:divide-ink-800 dark:border-ink-800" data-reveal>
        {FAQ.map((item, i) => {
          const isOpen = open === i;
          return (
            <li key={item.q}>
              <h3>
                <button
                  type="button"
                  id={`faq-q-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-medium text-ink-900 hover:text-accent-700 dark:text-ink-50 dark:hover:text-accent-300"
                >
                  {item.q}
                  <span
                    aria-hidden
                    className={`relative h-4 w-4 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}
                  >
                    <span className="absolute left-0 top-1/2 h-0.5 w-4 -translate-y-1/2 rounded bg-current" />
                    <span className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 rounded bg-current" />
                  </span>
                </button>
              </h3>
              <div
                id={`faq-a-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
              >
                <div className="overflow-hidden">
                  <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-ink-600 dark:text-ink-400">{item.a}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
