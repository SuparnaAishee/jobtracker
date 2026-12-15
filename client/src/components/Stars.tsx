import { useId, useState } from 'react';

const STAR_PATH =
  'M12 2.8l2.83 5.73 6.32.92-4.57 4.46 1.08 6.3L12 17.24l-5.66 2.97 1.08-6.3-4.57-4.46 6.32-.92z';

function Star({ filled, className }: { filled: boolean; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        d={STAR_PATH}
        className={filled ? 'fill-marigold-400 stroke-marigold-500' : 'fill-transparent stroke-ink-300 dark:stroke-ink-600'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Read-only star row. */
export function Stars({ rating, size = 'h-4 w-4' }: { rating: number; size?: string }) {
  const rounded = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} filled={n <= rounded} className={size} />
      ))}
    </span>
  );
}

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

/**
 * Star picker built on native radio buttons, so arrow keys, focus and screen
 * readers behave like any other radio group.
 */
export function StarInput({
  value,
  onChange,
  invalid
}: {
  value: number;
  onChange: (n: number) => void;
  invalid?: boolean;
}) {
  const name = useId();
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <fieldset>
      <legend className="label float-left">Rating</legend>
      <div className="clear-left flex items-center gap-3">
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="cursor-pointer rounded-md p-0.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-500"
              onMouseEnter={() => setHover(n)}
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={value === n}
                onChange={() => onChange(n)}
                className="sr-only"
                aria-label={`${n} star${n === 1 ? '' : 's'}, ${LABELS[n]}`}
                aria-invalid={invalid || undefined}
              />
              <Star
                filled={n <= shown}
                className={`h-7 w-7 transition-transform duration-100 ${n <= shown ? 'scale-105' : ''}`}
              />
            </label>
          ))}
        </div>
        <span className="text-sm text-ink-500 dark:text-ink-400" aria-hidden>
          {shown ? LABELS[shown] : 'Pick a rating'}
        </span>
      </div>
    </fieldset>
  );
}
