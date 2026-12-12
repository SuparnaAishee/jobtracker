import { ApplicationStatus, StatusLabels, type StatsResponse } from '../types';
import { StatusHex } from '../lib/statusColors';

const ORDER: ApplicationStatus[] = [
  ApplicationStatus.Saved,
  ApplicationStatus.Applied,
  ApplicationStatus.Screening,
  ApplicationStatus.Interviewing,
  ApplicationStatus.Offer,
  ApplicationStatus.Accepted,
  ApplicationStatus.Rejected,
  ApplicationStatus.Withdrawn
];

interface Props {
  stats: StatsResponse;
  active: ApplicationStatus | '';
  onSelect: (s: ApplicationStatus | '') => void;
}

/** The whole pipeline as one stacked bar. Clicking a segment or legend entry filters the table. */
export function StatusStrip({ stats, active, onSelect }: Props) {
  const count = (s: ApplicationStatus) => stats.byStatus.find((b) => b.status === s)?.count ?? 0;
  const present = ORDER.filter((s) => count(s) > 0);
  if (stats.total === 0) return null;

  const toggle = (s: ApplicationStatus) => onSelect(active === s ? '' : s);

  return (
    <div className="card mb-6 p-5">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Where your applications stand</h2>
        {active !== '' && (
          <button
            onClick={() => onSelect('')}
            className="text-xs font-medium text-accent-600 hover:text-accent-700 dark:text-accent-400"
          >
            Show all
          </button>
        )}
      </div>

      <div className="grow-x flex h-3 w-full gap-0.5 overflow-hidden rounded-full">
        {present.map((s) => (
          <button
            key={s}
            onClick={() => toggle(s)}
            title={`${StatusLabels[s]}: ${count(s)}`}
            aria-label={`Filter by ${StatusLabels[s]} (${count(s)})`}
            aria-pressed={active === s}
            className="h-full transition-opacity duration-200 first:rounded-l-full last:rounded-r-full hover:opacity-80"
            style={{
              width: `${(count(s) / stats.total) * 100}%`,
              background: StatusHex[s],
              opacity: active === '' || active === s ? 1 : 0.25
            }}
          />
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {present.map((s) => (
          <button
            key={s}
            onClick={() => toggle(s)}
            aria-pressed={active === s}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs transition-colors ${
              active === s
                ? 'bg-ink-900 text-white dark:bg-ink-100 dark:text-ink-900'
                : 'text-ink-600 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-850'
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: StatusHex[s] }} />
            {StatusLabels[s]}
            <span className="tabular-nums opacity-60">{count(s)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
