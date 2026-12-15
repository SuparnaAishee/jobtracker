import { useId, useState } from 'react';
import { ApplicationStatus } from '../../types';
import { StatusHex } from '../../lib/statusColors';

/**
 * Landing section: a funnel calculator. Visitors set their pace and conversion
 * rates; the funnel and the "applications per offer" answer update live.
 */

export function OfferMath() {
  const [perWeek, setPerWeek] = useState(10);
  const [weeks, setWeeks] = useState(8);
  const [response, setResponse] = useState(15);
  const [toInterview, setToInterview] = useState(50);
  const [toOffer, setToOffer] = useState(20);

  const applied = perWeek * weeks;
  const screens = applied * (response / 100);
  const interviews = screens * (toInterview / 100);
  const offers = interviews * (toOffer / 100);
  const conversion = (response / 100) * (toInterview / 100) * (toOffer / 100);
  const perOffer = conversion > 0 ? Math.ceil(1 / conversion) : Infinity;
  const weeklyForOne = conversion > 0 ? Math.ceil(1 / conversion / weeks) : Infinity;

  const stages = [
    { label: 'Applied', value: applied, color: StatusHex[ApplicationStatus.Applied] },
    { label: 'Screening', value: screens, color: StatusHex[ApplicationStatus.Screening] },
    { label: 'Interviewing', value: interviews, color: StatusHex[ApplicationStatus.Interviewing] },
    { label: 'Offer', value: offers, color: StatusHex[ApplicationStatus.Offer] }
  ];

  const fmt = (n: number) => (n >= 10 ? Math.round(n).toString() : n.toFixed(1).replace(/\.0$/, ''));

  return (
    <section id="offer-math" aria-labelledby="math-title" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-24">
      <div className="max-w-2xl" data-reveal>
        <h2 id="math-title" className="text-3xl font-semibold text-ink-900 sm:text-[2.75rem] sm:leading-[1.05] dark:text-ink-50">
          How many applications does one offer take?
        </h2>
        <p className="mt-4 text-lg text-ink-600 dark:text-ink-400">
          Set your pace and your hit rates. The analytics page measures your real ones, so you can see
          which stage is leaking.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.25fr]" data-reveal>
        <div className="space-y-6">
          <Slider label="Applications per week" value={perWeek} min={1} max={40} onChange={setPerWeek} format={(v) => `${v}`} />
          <Slider label="Weeks of searching" value={weeks} min={2} max={24} onChange={setWeeks} format={(v) => `${v}`} />
          <Slider label="Applications that get a reply" value={response} min={2} max={60} onChange={setResponse} format={(v) => `${v}%`} />
          <Slider label="Replies that become interviews" value={toInterview} min={10} max={100} step={5} onChange={setToInterview} format={(v) => `${v}%`} />
          <Slider label="Interviews that become offers" value={toOffer} min={5} max={60} onChange={setToOffer} format={(v) => `${v}%`} />
        </div>

        <div className="rounded-2xl border border-ink-200/80 bg-white p-6 sm:p-8 dark:border-ink-800 dark:bg-ink-900">
          <ol className="space-y-4" aria-label="Projected funnel">
            {stages.map((s) => (
              <li key={s.label}>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <span className="text-ink-600 dark:text-ink-400">{s.label}</span>
                  <span className="font-medium tabular-nums text-ink-900 dark:text-ink-50">{fmt(s.value)}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                  <div
                    className="h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none"
                    style={{ width: `${Math.max(1.5, (s.value / applied) * 100)}%`, background: s.color }}
                  />
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 grid gap-6 border-t border-ink-200/80 pt-6 sm:grid-cols-2 dark:border-ink-800" aria-live="polite">
            <div>
              <p className="font-display text-5xl font-semibold tabular-nums text-ink-900 dark:text-ink-50">{fmt(offers)}</p>
              <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
                expected {fmt(offers) === '1' ? 'offer' : 'offers'} in {weeks} weeks
              </p>
            </div>
            <div>
              <p className="font-display text-5xl font-semibold tabular-nums text-ink-900 dark:text-ink-50">
                {Number.isFinite(perOffer) ? perOffer : '–'}
              </p>
              <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">applications per offer at these rates</p>
            </div>
          </div>

          <p className="mt-6 rounded-lg bg-accent-50 px-4 py-3 text-sm text-accent-800 dark:bg-accent-500/10 dark:text-accent-200">
            {offers >= 1
              ? `On track. At ${perWeek} a week you should see about ${fmt(offers)} ${fmt(offers) === '1' ? 'offer' : 'offers'} in ${weeks} weeks.`
              : `To expect one offer in ${weeks} weeks, send about ${weeklyForOne} applications a week, or raise the rate that's lowest.`}
          </p>
        </div>
      </div>
    </section>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium text-ink-800 dark:text-ink-200">
          {label}
        </label>
        <output htmlFor={id} className="text-sm font-medium tabular-nums text-accent-700 dark:text-accent-300">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range w-full"
        style={{ ['--pct' as string]: `${pct}%` }}
      />
    </div>
  );
}
