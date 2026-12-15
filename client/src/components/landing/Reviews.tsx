import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HttpError } from '../../api/client';
import * as reviewsApi from '../../api/reviews';
import { useAuth } from '../../auth/AuthContext';
import { StarInput, Stars } from '../Stars';

const MIN_COMMENT = 20;
const MAX_COMMENT = 1000;
const AUTOPLAY_MS = 7000;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');

const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

const NO_REVIEWS: reviewsApi.PublicReviews = { averageRating: 0, count: 0, ratingCounts: [0, 0, 0, 0, 0], reviews: [] };

/** Approved reviews. `undefined` while loading; a failed load counts as no reviews. */
export function usePublicReviews() {
  const [data, setData] = useState<reviewsApi.PublicReviews | undefined>(undefined);
  useEffect(() => {
    reviewsApi.listPublic(9).then(setData).catch(() => setData(NO_REVIEWS));
  }, []);
  return data;
}

/* ------------------------------------------------------------ examples */

interface ShownReview {
  id: string;
  name: string;
  role: string | null;
  rating: number;
  comment: string;
  createdAt: string | null;
  example: boolean;
}

/**
 * Shown only while no real review has been approved. Every one is tagged
 * "Example" and worded as a description, never as a quote from a person. The
 * first approved review replaces them all.
 */
const EXAMPLES: ShownReview[] = [
  {
    role: 'A job seeker tracking applications',
    rating: 5,
    comment: 'A review here might say how the pipeline board kept every application, follow-up and interview in one place.'
  },
  {
    role: 'Someone using the AI fit check',
    rating: 4,
    comment: 'A review here could describe pasting a job post, seeing the fit score and the missing skills, then fixing the resume before applying.'
  },
  {
    role: 'Someone preparing for interviews',
    rating: 5,
    comment: 'A review here might mention practising questions generated from the job post and getting each answer graded.'
  },
  {
    role: 'Someone moving off a spreadsheet',
    rating: 4,
    comment: 'A review here could talk about importing an old spreadsheet as a CSV and seeing every application land in the right stage.'
  }
].map((e, i) => ({ ...e, id: `example-${i}`, name: 'Example review', createdAt: null, example: true }));

const countRatings = (items: ShownReview[]) =>
  [1, 2, 3, 4, 5].map((star) => items.filter((r) => r.rating === star).length);

/* -------------------------------------------------------------- section */

/** Home page section: a rating breakdown you can filter by, and a spotlight that steps through reviews. */
export function Reviews({ data }: { data: reviewsApi.PublicReviews | undefined }) {
  const real = !!data && data.count > 0;
  const items: ShownReview[] = real
    ? data.reviews.map((r) => ({ ...r, example: false }))
    : EXAMPLES;
  const ratingCounts = real ? data.ratingCounts : countRatings(EXAMPLES);
  const total = ratingCounts.reduce((a, b) => a + b, 0);
  const average = real
    ? data.averageRating
    : Math.round((EXAMPLES.reduce((a, r) => a + r.rating, 0) / EXAMPLES.length) * 10) / 10;

  const [star, setStar] = useState<number | null>(null);
  const shown = star ? items.filter((r) => r.rating === star) : items;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-20 border-y border-ink-200 bg-white py-24 dark:border-ink-800 dark:bg-ink-900">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-xl" data-reveal>
          <h2 id="reviews-title" className="text-3xl font-semibold text-ink-900 sm:text-[2.75rem] sm:leading-[1.05] dark:text-ink-50">
            What people say.
          </h2>
          <p className="mt-4 text-lg text-ink-600 dark:text-ink-400">
            {real
              ? 'Reviews from people who have used JobTrackr, published after a quick check.'
              : 'Reviews from people who use JobTrackr will appear here. Until the first one is approved, these examples show how it works.'}
          </p>
        </div>

        {data === undefined ? (
          <div className="mt-12 h-80 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" aria-hidden />
        ) : (
          <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)] lg:gap-8">
            <RatingPanel
              average={average}
              total={total}
              ratingCounts={ratingCounts}
              selected={star}
              onSelect={(n) => setStar((cur) => (cur === n ? null : n))}
              example={!real}
            />
            {/* Remount when the filter changes so the spotlight restarts at the first match. */}
            <Spotlight key={star ?? 'all'} items={shown} />
          </div>
        )}
      </div>
    </section>
  );
}

/* --------------------------------------------------------- rating panel */

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

function RatingPanel({
  average,
  total,
  ratingCounts,
  selected,
  onSelect,
  example
}: {
  average: number;
  total: number;
  ratingCounts: number[];
  selected: number | null;
  onSelect: (star: number) => void;
  example: boolean;
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const max = Math.max(1, ...ratingCounts);

  return (
    <div ref={ref} className="flex flex-col rounded-3xl bg-ink-50 p-7 sm:p-8 dark:bg-ink-950">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-7xl font-semibold leading-none tabular text-ink-900 dark:text-ink-50">
            {average.toFixed(1)}
          </p>
          <div className="mt-3">
            <Stars rating={average} size="h-5 w-5" />
          </div>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
            {example ? `Across ${total} example reviews` : `From ${total} review${total === 1 ? '' : 's'}`}
          </p>
        </div>
        {example && <ExampleTag />}
      </div>

      <div className="mt-8" role="group" aria-label="Filter reviews by rating">
        {[5, 4, 3, 2, 1].map((n, row) => {
          const count = ratingCounts[n - 1] ?? 0;
          const active = selected === n;
          const dimmed = selected !== null && !active;
          return (
            <button
              key={n}
              type="button"
              onClick={() => onSelect(n)}
              disabled={count === 0}
              aria-pressed={active}
              aria-label={`${n} star${n === 1 ? '' : 's'}: ${count} review${count === 1 ? '' : 's'}${active ? ', showing only these' : ''}`}
              className={`group flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors enabled:hover:bg-white disabled:cursor-default dark:enabled:hover:bg-ink-900 ${
                active ? 'bg-white shadow-soft dark:bg-ink-900' : ''
              }`}
            >
              <span className={`w-7 shrink-0 text-sm font-medium tabular transition-colors ${dimmed || count === 0 ? 'text-ink-400' : 'text-ink-700 dark:text-ink-200'}`}>
                {n}★
              </span>
              <span className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-ink-200/80 dark:bg-ink-800">
                <span
                  className={`absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-700 ease-out motion-reduce:transition-none ${
                    dimmed ? 'bg-ink-300 dark:bg-ink-600' : 'bg-marigold-400'
                  }`}
                  style={{ width: inView ? `${(count / max) * 100}%` : '0%', transitionDelay: inView ? `${row * 90}ms` : '0ms' }}
                />
              </span>
              <span className={`w-6 shrink-0 text-right text-sm tabular ${dimmed || count === 0 ? 'text-ink-400' : 'text-ink-600 dark:text-ink-300'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 min-h-[1.25rem] px-2 text-xs text-ink-500 dark:text-ink-400" aria-live="polite">
        {selected ? (
          <>
            Showing {selected}-star reviews.{' '}
            <button type="button" onClick={() => onSelect(selected)} className="font-medium text-accent-700 underline-offset-2 hover:underline dark:text-accent-300">
              Show all
            </button>
          </>
        ) : (
          'Pick a rating to see only those reviews.'
        )}
      </p>

      <div className="mt-auto pt-8">
        <Link to="/review" className="btn-primary w-full justify-center">
          {example ? 'Write the first review' : 'Write a review'}
        </Link>
      </div>
    </div>
  );
}

function ExampleTag() {
  return (
    <span className="shrink-0 rounded-full bg-ink-200/80 px-2.5 py-0.5 text-xs font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-300">
      Example
    </span>
  );
}

/* ------------------------------------------------------------ spotlight */

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Spotlight({ items }: { items: ShownReview[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(prefersReducedMotion);
  const count = items.length;
  const r = items[Math.min(index, count - 1)];
  const autoplay = count > 1 && !stopped;
  const paused = hovered || focused;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);
  // Any deliberate choice by the visitor stops the automatic rotation for good.
  const choose = (i: number) => {
    setStopped(true);
    go(i);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      choose(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      choose(index - 1);
    }
  };

  if (!r) return null;

  return (
    <div
      className="relative flex flex-col overflow-hidden rounded-3xl bg-accent-700 text-white dark:bg-accent-900"
      role="region"
      aria-roledescription="carousel"
      aria-label="Reviews"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      onTouchStart={() => setStopped(true)}
    >
      {/* Oversized quote mark: the one decorative flourish. */}
      <svg viewBox="0 0 64 48" className="pointer-events-none absolute bottom-24 right-8 h-28 w-36 text-white/[0.08] sm:h-36 sm:w-48" aria-hidden>
        <path fill="currentColor" d="M0 48V28C0 12 8 2 24 0l2 7C17 10 13 16 13 24h11v24H0zm38 0V28C38 12 46 2 62 0l2 7c-9 3-13 9-13 17h11v24H38z" />
      </svg>

      <div
        key={r.id}
        className="relative flex flex-1 flex-col p-8 animate-slide-up motion-reduce:animate-none sm:p-10"
        aria-live={autoplay && !paused ? 'off' : 'polite'}
        aria-roledescription="slide"
        aria-label={`${index + 1} of ${count}`}
      >
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <svg key={n} viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                <path
                  d="M12 2.8l2.83 5.73 6.32.92-4.57 4.46 1.08 6.3L12 17.24l-5.66 2.97 1.08-6.3-4.57-4.46 6.32-.92z"
                  className={n <= r.rating ? 'fill-marigold-400' : 'fill-white/20'}
                />
              </svg>
            ))}
          </span>
          {r.example && (
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white">Example</span>
          )}
        </div>

        <blockquote
          className={`mt-6 flex-1 whitespace-pre-line font-display leading-snug ${
            r.comment.length > 260 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[1.9rem]'
          } ${r.example ? 'text-white/85' : 'text-white'}`}
        >
          {r.example ? r.comment : `“${r.comment}”`}
        </blockquote>

        <div className="mt-8 flex items-center gap-4">
          <Avatar review={r} size="h-12 w-12" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{r.name}</p>
            <p className="truncate text-sm text-accent-100/80">
              {[r.role, r.createdAt ? monthYear(r.createdAt) : null].filter(Boolean).join(', ')}
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="relative flex items-center justify-between gap-4 border-t border-white/15 px-8 py-4 sm:px-10">
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto py-1">
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              onClick={() => choose(i)}
              aria-label={`Show review ${i + 1} of ${count}${it.example ? ' (example)' : `, by ${it.name}`}`}
              aria-current={i === index ? 'true' : undefined}
              className={`shrink-0 rounded-full transition-all duration-200 ${
                i === index ? 'ring-2 ring-marigold-400 ring-offset-2 ring-offset-accent-700 dark:ring-offset-accent-900' : 'opacity-60 hover:opacity-100'
              }`}
            >
              <Avatar review={it} size="h-9 w-9" />
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="mr-1 hidden text-sm tabular text-accent-100/80 sm:inline" aria-hidden>
            {index + 1} / {count}
          </span>
          <ArrowButton dir="prev" disabled={count < 2} onClick={() => choose(index - 1)} />
          <ArrowButton dir="next" disabled={count < 2} onClick={() => choose(index + 1)} />
        </div>
      </div>

      {/* Autoplay timer: the bar's own animation end advances the slide. */}
      {autoplay && (
        <span className="absolute inset-x-0 bottom-0 h-1 bg-white/10" aria-hidden>
          <span
            key={`${r.id}-timer`}
            className="block h-full origin-left bg-marigold-400"
            style={{
              animation: `review-timer ${AUTOPLAY_MS}ms linear forwards`,
              animationPlayState: paused ? 'paused' : 'running'
            }}
            onAnimationEnd={() => go(index + 1)}
          />
        </span>
      )}
    </div>
  );
}

function Avatar({ review, size }: { review: ShownReview; size: string }) {
  return (
    <span className={`inline-flex ${size} shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-semibold text-white`} aria-hidden>
      {review.example ? (
        <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="8.5" r="3.5" />
          <path d="M5 19.5c1.3-3.3 4-5 7-5s5.7 1.7 7 5" />
        </svg>
      ) : (
        initials(review.name)
      )}
    </span>
  );
}

function ArrowButton({ dir, onClick, disabled }: { dir: 'prev' | 'next'; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 'prev' ? 'Previous review' : 'Next review'}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-40"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {dir === 'prev' ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}
      </svg>
    </button>
  );
}

type Status = 'idle' | 'sending' | 'sent';

/** The review form. Used on its own page at /review. */
export function ReviewForm() {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [comment, setComment] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);

  // Prefill the name for signed-in users, without overwriting what they typed.
  useEffect(() => {
    if (user?.displayName) setName((n) => n || user.displayName);
  }, [user?.displayName]);

  const trimmed = comment.trim().length;
  const problems = {
    rating: rating === 0 ? 'Pick a rating.' : null,
    name: name.trim() ? null : 'Add your name.',
    comment: trimmed < MIN_COMMENT ? `Write at least ${MIN_COMMENT} characters.` : null
  };
  const valid = !problems.rating && !problems.name && !problems.comment;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!valid) return;
    setStatus('sending');
    setError(null);
    try {
      await reviewsApi.submit({ name: name.trim(), role: role.trim() || null, rating, comment: comment.trim(), website });
      setStatus('sent');
    } catch (err) {
      setStatus('idle');
      if (err instanceof HttpError && err.status === 429) {
        setError('You’ve sent a few reviews already. Try again in an hour.');
      } else if (err instanceof HttpError && err.body?.errors) {
        setError(Object.values(err.body.errors).flat().join(' '));
      } else {
        setError('Your review didn’t send. Check your connection and try again.');
      }
    }
  };

  if (status === 'sent') {
    return (
      <div role="status">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h3 className="mt-5 text-xl font-semibold text-ink-900 dark:text-ink-50">Review sent.</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-600 dark:text-ink-400">
          Thanks for writing it. It will appear on the home page once it has been approved.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Back to the home page
        </Link>
      </div>
    );
  }

  const showErr = (k: keyof typeof problems) => (tried ? problems[k] : null);

  return (
    <form onSubmit={onSubmit} noValidate className="relative" aria-label="Review">
      <div className="space-y-5">
        <div>
          <StarInput value={rating} onChange={setRating} invalid={!!showErr('rating')} />
          {showErr('rating') && <FieldError>{problems.rating}</FieldError>}
        </div>

        <div>
          <label htmlFor="review-name" className="label">Name</label>
          <input
            id="review-name"
            className="input"
            value={name}
            maxLength={80}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!showErr('name') || undefined}
          />
          {showErr('name') && <FieldError>{problems.name}</FieldError>}
        </div>

        <div>
          <label htmlFor="review-role" className="label">
            Role <span className="font-normal text-ink-400">(optional)</span>
          </label>
          <input
            id="review-role"
            className="input"
            value={role}
            maxLength={120}
            autoComplete="organization-title"
            placeholder="Frontend developer"
            onChange={(e) => setRole(e.target.value)}
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="review-comment" className="label">Review</label>
            <span className={`text-xs tabular ${trimmed > 0 && trimmed < MIN_COMMENT ? 'text-ink-500' : 'text-ink-400'}`} aria-live="polite">
              {trimmed < MIN_COMMENT ? `${MIN_COMMENT - trimmed} more to go` : `${comment.length}/${MAX_COMMENT}`}
            </span>
          </div>
          <textarea
            id="review-comment"
            className="input min-h-[8rem] resize-y"
            value={comment}
            maxLength={MAX_COMMENT}
            placeholder="What did it help with? What would you change?"
            onChange={(e) => setComment(e.target.value)}
            aria-invalid={!!showErr('comment') || undefined}
          />
          {showErr('comment') && <FieldError>{problems.comment}</FieldError>}
        </div>

        {/* Honeypot: off-screen and skipped by keyboard and screen readers. Bots fill it in. */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
          <label htmlFor="review-website">Website</label>
          <input id="review-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>

        {error && (
          <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary w-full justify-center" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send review'}
        </button>
      </div>
    </form>
  );
}

function FieldError({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">{children}</p>;
}
