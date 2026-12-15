import { useEffect, useRef, useState } from 'react';
import { ApplicationStatus, type ApplicationStatus as Status } from '../../types';
import { StatusHex, companyHue } from '../../lib/statusColors';

/**
 * Landing section: change a status on the "laptop" and watch the "phone"
 * pick it up a beat later, the way SignalR pushes changes to every open tab.
 */

const OPTIONS: { value: Status; label: string }[] = [
  { value: ApplicationStatus.Saved, label: 'Saved' },
  { value: ApplicationStatus.Applied, label: 'Applied' },
  { value: ApplicationStatus.Screening, label: 'Screening' },
  { value: ApplicationStatus.Interviewing, label: 'Interviewing' },
  { value: ApplicationStatus.Offer, label: 'Offer' },
  { value: ApplicationStatus.Rejected, label: 'Rejected' }
];

const labelOf = (s: Status) => OPTIONS.find((o) => o.value === s)?.label ?? '';

type Row = { id: string; company: string; role: string; status: Status };

const ROWS: Row[] = [
  { id: 'a', company: 'Monzo', role: 'Backend Engineer', status: ApplicationStatus.Interviewing },
  { id: 'b', company: 'Shopify', role: 'Platform Developer', status: ApplicationStatus.Applied },
  { id: 'c', company: 'Klarna', role: 'Software Engineer', status: ApplicationStatus.Screening }
];

const SYNC_MS = 450;

export function LiveSyncDemo() {
  const [laptop, setLaptop] = useState(ROWS);
  const [phone, setPhone] = useState(ROWS);
  const [flash, setFlash] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const change = (id: string, status: Status) => {
    const next = laptop.map((r) => (r.id === id ? { ...r, status } : r));
    setLaptop(next);
    const row = next.find((r) => r.id === id)!;
    timers.current.push(
      setTimeout(() => {
        setPhone(next);
        setFlash(id);
        setToast(`${row.company} moved to ${labelOf(status)}`);
      }, SYNC_MS),
      setTimeout(() => setFlash((f) => (f === id ? null : f)), SYNC_MS + 1200),
      setTimeout(() => setToast(null), SYNC_MS + 2600)
    );
  };

  return (
    <section id="live-sync" aria-labelledby="sync-title" className="scroll-mt-20 border-y border-ink-200/80 bg-white py-24 dark:border-ink-800 dark:bg-ink-900/40">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-[1fr_1.4fr]">
        <div data-reveal>
          <h2 id="sync-title" className="text-3xl font-semibold text-ink-900 sm:text-[2.75rem] sm:leading-[1.05] dark:text-ink-50">
            Update it anywhere. See it everywhere.
          </h2>
          <p className="mt-4 text-lg text-ink-600 dark:text-ink-400">
            Change a status on the laptop. Every open tab gets the change pushed over SignalR, so the
            phone is current without a refresh.
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-ink-200/80 pt-6 dark:border-ink-800">
            <div>
              <dt className="text-sm text-ink-500 dark:text-ink-400">Transport</dt>
              <dd className="mt-1 font-medium text-ink-900 dark:text-ink-50">WebSockets via SignalR</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-500 dark:text-ink-400">Scope</dt>
              <dd className="mt-1 font-medium text-ink-900 dark:text-ink-50">Your account only</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-end" data-reveal>
          {/* Laptop */}
          <div className="w-full min-w-0 flex-1 rounded-xl border border-ink-200 bg-ink-50 shadow-lift dark:border-ink-700 dark:bg-ink-950">
            <div className="flex items-center gap-1.5 border-b border-ink-200 px-3 py-2.5 dark:border-ink-800">
              <span className="h-2.5 w-2.5 rounded-full bg-ink-300 dark:bg-ink-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink-300 dark:bg-ink-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-ink-300 dark:bg-ink-700" />
              <span className="ml-3 text-xs text-ink-500 dark:text-ink-400">Laptop</span>
            </div>
            <ul className="divide-y divide-ink-200 bg-white dark:divide-ink-800 dark:bg-ink-900">
              {laptop.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-4 py-3">
                  <Monogram name={r.company} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink-900 dark:text-ink-50">{r.company}</span>
                    <span className="block truncate text-xs text-ink-500 dark:text-ink-400">{r.role}</span>
                  </span>
                  <label className="sr-only" htmlFor={`sync-${r.id}`}>
                    Status for {r.company}
                  </label>
                  <select
                    id={`sync-${r.id}`}
                    value={r.status}
                    onChange={(e) => change(r.id, Number(e.target.value) as Status)}
                    className="rounded-lg border border-ink-200 bg-white py-1 pl-2 pr-7 text-sm text-ink-900 hover:border-ink-300 focus:border-accent-500 focus:outline-none dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100"
                  >
                    {OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
            <p className="px-4 py-2.5 text-xs text-ink-500 dark:text-ink-400">Try changing a status.</p>
          </div>

          {/* Phone */}
          <div className="relative w-56 shrink-0 rounded-[2rem] border-[6px] border-ink-900 bg-ink-50 p-2 shadow-lift dark:border-ink-700 dark:bg-ink-950">
            <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-ink-300 dark:bg-ink-700" aria-hidden />
            <p className="px-2 pb-2 text-xs font-medium text-ink-500 dark:text-ink-400">Phone</p>
            <ul className="space-y-1.5" aria-label="Phone view">
              {phone.map((r) => (
                <li
                  key={r.id}
                  className={`rounded-xl border bg-white px-3 py-2.5 transition-colors duration-700 dark:bg-ink-900 ${
                    flash === r.id
                      ? 'border-accent-400 bg-accent-50 dark:border-accent-500/60 dark:bg-accent-500/10'
                      : 'border-ink-200 dark:border-ink-800'
                  }`}
                >
                  <span className="block truncate text-sm font-medium text-ink-900 dark:text-ink-50">{r.company}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-500 dark:text-ink-400">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: StatusHex[r.status] }} />
                    {labelOf(r.status)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="h-14 px-1 pt-2" aria-live="polite">
              {toast && (
                <p className="rounded-lg bg-ink-900 px-3 py-2 text-xs text-white animate-slide-up dark:bg-ink-100 dark:text-ink-900">
                  {toast}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Monogram({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white"
      style={{ background: `hsl(${companyHue(name)} 50% 45%)` }}
    >
      {name[0]}
    </span>
  );
}
