import { useState } from 'react';
import { StatusLabels, type ApplicationStatus } from '../../types';
import { StatusHex } from '../../lib/statusColors';
import type { StatusBreakdownItem } from '../../api/stats';

/** Donut of applications by status. Hovering a slice or a legend row highlights both. */
export function StatusDonut({ items }: { items: StatusBreakdownItem[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const data = items.filter((i) => i.count > 0);
  const total = data.reduce((n, i) => n + i.count, 0);

  if (total === 0) return <div className="text-sm text-ink-500">No applications yet.</div>;

  const R = 52;
  const C = 2 * Math.PI * R;
  const GAP = data.length > 1 ? 2 : 0;
  let offset = 0;
  const focused = data.find((d) => d.status === hover);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative">
        <svg viewBox="0 0 140 140" className="h-40 w-40 -rotate-90" role="img" aria-label="Applications by status">
          <circle cx="70" cy="70" r={R} fill="none" strokeWidth="16" className="stroke-ink-100 dark:stroke-ink-800" />
          {data.map((d) => {
            const len = (d.count / total) * C;
            const seg = (
              <circle
                key={d.status}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={StatusHex[d.status as ApplicationStatus]}
                strokeWidth={hover === d.status ? 20 : 16}
                strokeDasharray={`${Math.max(0, len - GAP)} ${C}`}
                strokeDashoffset={-offset}
                opacity={hover === null || hover === d.status ? 1 : 0.3}
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setHover(d.status)}
                onMouseLeave={() => setHover(null)}
              >
                <title>{`${StatusLabels[d.status as ApplicationStatus]}: ${d.count}`}</title>
              </circle>
            );
            offset += len;
            return seg;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums text-ink-900 dark:text-ink-50">
            {focused ? focused.count : total}
          </span>
          <span className="text-xs text-ink-500 dark:text-ink-400">
            {focused ? StatusLabels[focused.status as ApplicationStatus] : 'total'}
          </span>
        </div>
      </div>

      <ul className="w-full space-y-0.5 text-sm">
        {data.map((d) => (
          <li
            key={d.status}
            onMouseEnter={() => setHover(d.status)}
            onMouseLeave={() => setHover(null)}
            className={`flex items-center justify-between rounded-md px-2 py-1 transition-colors ${
              hover === d.status ? 'bg-ink-100 dark:bg-ink-850' : ''
            }`}
          >
            <span className="flex items-center gap-2 text-ink-700 dark:text-ink-300">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: StatusHex[d.status as ApplicationStatus] }} />
              {StatusLabels[d.status as ApplicationStatus]}
            </span>
            <span className="tabular-nums font-medium text-ink-900 dark:text-ink-100">
              {d.count}
              <span className="ml-2 text-xs font-normal text-ink-400">{Math.round((d.count / total) * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
