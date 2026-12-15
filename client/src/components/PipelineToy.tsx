import { useEffect, useRef, useState } from 'react';
import { ApplicationStatus } from '../types';
import { StatusHex, companyHue } from '../lib/statusColors';

/**
 * Landing-page hero illustration: a miniature pipeline board. Each card is a
 * button; clicking it moves the application one stage forward (and Offer
 * loops back to Saved). Plays one short demo on load unless the visitor
 * prefers reduced motion.
 */

const STAGES = [
  { label: 'Saved', color: StatusHex[ApplicationStatus.Saved] },
  { label: 'Applied', color: StatusHex[ApplicationStatus.Applied] },
  { label: 'Interview', color: StatusHex[ApplicationStatus.Interviewing] },
  { label: 'Offer', color: StatusHex[ApplicationStatus.Offer] }
];
const OFFER = STAGES.length - 1;

const HEADER_H = 40;
const ROW_H = 62;
const ROWS = 3;

interface Card {
  id: string;
  company: string;
  role: string;
  stage: number;
  /** Monotonic counter — orders cards inside a column by arrival. */
  arrived: number;
}

const INITIAL: Card[] = [
  { id: 'a', company: 'Stripe', role: 'Backend Engineer', stage: 1, arrived: 1 },
  { id: 'b', company: 'Linear', role: 'Platform Engineer', stage: 2, arrived: 2 },
  { id: 'c', company: 'Notion', role: 'API Engineer', stage: 0, arrived: 3 },
  { id: 'd', company: 'Vercel', role: 'Frontend Engineer', stage: 1, arrived: 4 }
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function PipelineToy() {
  const [cards, setCards] = useState(INITIAL);
  const [bursts, setBursts] = useState<{ key: number; stage: number; row: number }[]>([]);
  const [announce, setAnnounce] = useState('');
  const [touched, setTouched] = useState(false);
  const counter = useRef(INITIAL.length);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Timers fire with stale closures, so read the latest cards through a ref.
  const cardsRef = useRef(cards);
  cardsRef.current = cards;

  const advance = (id: string) => {
    const prev = cardsRef.current;
    const card = prev.find((c) => c.id === id);
    if (!card) return;
    const stage = card.stage === OFFER ? 0 : card.stage + 1;
    // A column holds at most ROWS cards; a full one can't take more.
    if (prev.filter((c) => c.stage === stage).length >= ROWS) {
      setAnnounce(`${STAGES[stage].label} is full.`);
      return;
    }
    counter.current += 1;
    const next = prev.map((c) => (c.id === id ? { ...c, stage, arrived: counter.current } : c));
    const row = next
      .filter((c) => c.stage === stage)
      .sort((x, y) => x.arrived - y.arrived)
      .findIndex((c) => c.id === id);
    cardsRef.current = next;
    setCards(next);
    setAnnounce(`${card.company} moved to ${STAGES[stage].label}.`);
    if (stage === OFFER && !prefersReducedMotion()) {
      const key = counter.current;
      setBursts((b) => [...b, { key, stage, row }]);
      setTimeout(() => setBursts((b) => b.filter((x) => x.key !== key)), 900);
    }
  };

  // One orchestrated demo: Stripe walks Applied → Interview → Offer.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    timers.current.push(setTimeout(() => advance('a'), 1100));
    timers.current.push(setTimeout(() => advance('a'), 2100));
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const onCardClick = (id: string) => {
    if (!touched) {
      // The visitor took over: cancel any remaining demo steps.
      timers.current.forEach(clearTimeout);
      timers.current = [];
      setTouched(true);
    }
    advance(id);
  };

  const slot = (card: Card) =>
    cards.filter((c) => c.stage === card.stage).sort((x, y) => x.arrived - y.arrived).indexOf(card);

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <div
        className="relative overflow-hidden rounded-[1.25rem] border border-ink-200/80 bg-white p-2 shadow-board dark:border-ink-800 dark:bg-ink-900"
        style={{ height: HEADER_H + ROWS * ROW_H + 16 }}
      >
        {/* Columns */}
        <div className="absolute inset-2 grid grid-cols-4 gap-2">
          {STAGES.map((s, i) => {
            const count = cards.filter((c) => c.stage === i).length;
            return (
              <div
                key={s.label}
                className={`rounded-xl transition-colors duration-500 ${
                  i === OFFER && count > 0
                    ? 'bg-emerald-50/80 dark:bg-emerald-500/[0.07]'
                    : 'bg-ink-50 dark:bg-ink-950/60'
                }`}
              >
                <div className="flex items-center justify-between px-3" style={{ height: HEADER_H }}>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-ink-600 dark:text-ink-300">
                    <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <span
                    key={count}
                    className="animate-fade-in text-xs tabular-nums text-ink-400 dark:text-ink-500"
                  >
                    {count}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cards — absolutely positioned so a stage change animates across columns */}
        {cards.map((card) => {
          const row = slot(card);
          const hue = companyHue(card.company);
          const atOffer = card.stage === OFFER;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onCardClick(card.id)}
              aria-label={`${card.company}, ${card.role}, in ${STAGES[card.stage].label}. Move to ${
                STAGES[atOffer ? 0 : card.stage + 1].label
              }.`}
              className={`group absolute flex items-center gap-2 rounded-lg border bg-white px-2 py-2 text-left shadow-soft transition-[left,top,box-shadow,border-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:shadow-lift motion-reduce:transition-none dark:bg-ink-900 ${
                atOffer
                  ? 'border-emerald-300 dark:border-emerald-500/50'
                  : 'border-ink-200 hover:border-accent-300 dark:border-ink-700 dark:hover:border-accent-500/50'
              }`}
              style={{
                left: `calc(8px + ${card.stage} * (100% - 16px + 8px) / 4 + 6px)`,
                width: `calc((100% - 16px - 24px) / 4 - 12px)`,
                top: 8 + HEADER_H + row * ROW_H,
                height: ROW_H - 10
              }}
            >
              <span
                className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold text-white sm:inline-flex"
                style={{ background: `hsl(${hue} 55% 50%)` }}
                aria-hidden
              >
                {card.company[0]}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-ink-900 dark:text-ink-100">
                  {card.company}
                </span>
                <span className="block truncate text-[11px] text-ink-500 dark:text-ink-400">{card.role}</span>
              </span>
              <span
                aria-hidden
                className="ml-auto hidden shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-accent-500 md:block lg:hidden 2xl:block"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d={atOffer ? 'M3 8a5 5 0 1 0 1.5-3.5M3 3v2.5h2.5' : 'M6 3l5 5-5 5'} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
          );
        })}

        {/* Offer burst */}
        {bursts.map((b) => (
          <span
            key={b.key}
            aria-hidden
            className="pointer-events-none absolute"
            style={{
              left: `calc(8px + ${b.stage} * (100% - 8px) / 4 + (100% - 40px) / 8)`,
              top: 8 + HEADER_H + b.row * ROW_H + (ROW_H - 10) / 2
            }}
          >
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              const r = 34 + (i % 3) * 10;
              return (
                <span
                  key={i}
                  className="burst-dot absolute h-1.5 w-1.5 rounded-full"
                  style={{
                    background: i % 2 ? '#E9A23B' : '#8b5cf6',
                    ['--dx' as string]: `${Math.cos(a) * r}px`,
                    ['--dy' as string]: `${Math.sin(a) * r}px`
                  }}
                />
              );
            })}
          </span>
        ))}
      </div>

      <p className="mt-3 text-center text-xs text-ink-500 dark:text-ink-400">
        {touched ? 'Every move updates the column counts, just like your real pipeline.' : 'Click any card to move it to the next stage.'}
      </p>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}
