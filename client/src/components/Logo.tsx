import { Link } from 'react-router-dom';

/** The mark: a stepped path climbing through pipeline stages to the offer (the marigold dot). */
export function LogoMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" className="fill-accent-600 dark:fill-accent-500" />
      <path
        d="M8 23V19h5v-4h5v-4h6"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="11" r="3.2" fill="#E9A23B" />
    </svg>
  );
}

export function Logo({ to = '/', size = 'md', inverted = false }: { to?: string; size?: 'sm' | 'md'; inverted?: boolean }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2.5 rounded-md ${inverted ? 'text-white' : 'text-ink-900 dark:text-ink-50'}`}
      aria-label="JobTrackr home"
    >
      <LogoMark className={size === 'sm' ? 'h-6 w-6' : 'h-7 w-7'} />
      <span className={`font-display font-semibold tracking-tight ${size === 'sm' ? 'text-base' : 'text-lg'}`}>
        JobTrackr
      </span>
    </Link>
  );
}
