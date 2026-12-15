import { useCallback, useEffect, useRef, useState } from 'react';
import { Layout } from '../components/Layout';
import { StatusBadge } from '../components/StatusBadge';
import { ApplicationForm } from '../components/ApplicationForm';
import { BulkImportPanel } from '../components/BulkImportPanel';
import * as api from '../api/jobApplications';
import { ApplicationStatus, StatusLabels, type JobApplication, type StatsResponse } from '../types';
import { HttpError } from '../api/client';
import { buildConnection, startWithRetry, type ApplicationChangedEvent } from '../realtime/notificationsHub';
import { useAuth } from '../auth/AuthContext';
import { StatusStrip } from '../components/StatusStrip';
import { Pagination } from '../components/Pagination';
import { ChatIcon, SendIcon, TrophyIcon, XCircleIcon } from '../components/icons';
import { StatusHex, companyHue } from '../lib/statusColors';

export function DashboardPage() {
  const [items, setItems] = useState<JobApplication[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('');
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState<JobApplication | null>(null);
  const [liveBadge, setLiveBadge] = useState<string | null>(null);
  const liveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tableTop = useRef<HTMLDivElement | null>(null);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const { token } = useAuth();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.list({
        search: search || undefined,
        status: statusFilter === '' ? undefined : statusFilter,
        page,
        pageSize
      });
      // Deleting the last row on the final page leaves it empty: step back a page.
      if (result.items.length === 0 && page > 1 && result.totalPages > 0) {
        setPage(Math.min(page - 1, result.totalPages));
        return;
      }
      setItems(result.items);
      setTotal(result.totalItems);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, pageSize]);

  // A new search, filter or page size starts again from the first page.
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, pageSize]);

  // Stats reflect the full pipeline, not the filtered/paginated table — so
  // they're fetched independently and refreshed only when applications change.
  const loadStats = useCallback(async () => {
    try {
      setStats(await api.getStats());
    } catch {
      // Non-fatal: cards will fall back to 0 rather than blocking the page.
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // SignalR — refresh the table whenever the server tells us this user's
  // applications changed (e.g. another browser tab created/deleted one).
  useEffect(() => {
    if (!token) return;
    const conn = buildConnection();
    const onChange = (evt: ApplicationChangedEvent) => {
      load();
      loadStats();
      setLiveBadge(`Live: ${evt.kind}`);
      if (liveTimer.current) clearTimeout(liveTimer.current);
      liveTimer.current = setTimeout(() => setLiveBadge(null), 2500);
    };
    conn.on('applicationChanged', onChange);
    startWithRetry(conn);
    return () => {
      conn.off('applicationChanged', onChange);
      conn.stop().catch(() => {});
      if (liveTimer.current) clearTimeout(liveTimer.current);
    };
  }, [token, load, loadStats]);

  const statusCount = (s: ApplicationStatus): number =>
    stats?.byStatus.find((b) => b.status === s)?.count ?? 0;

  const handleCreate = async (req: Parameters<typeof api.create>[0]) => {
    await api.create(req);
    setShowForm(false);
    await Promise.all([load(), loadStats()]);
  };

  const handleUpdate = async (req: Parameters<typeof api.create>[0]) => {
    if (!editing) return;
    await api.update(editing.id, req);
    setEditing(null);
    await Promise.all([load(), loadStats()]);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this application?')) return;
    try {
      await api.remove(id);
      await Promise.all([load(), loadStats()]);
    } catch (err) {
      if (err instanceof HttpError) setError(err.message);
    }
  };

  return (
    <Layout>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-900 dark:text-ink-50">
            Your applications
          </h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-ink-600 dark:text-ink-400">
            {total} {total === 1 ? 'application' : 'applications'} tracked
            {liveBadge && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30 animate-fade-in">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                {liveBadge}
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setShowImport((v) => !v);
              setShowForm(false);
              setEditing(null);
            }}
            className="btn-ghost"
          >
            {showImport ? 'Close import' : 'Import CSV'}
          </button>
          <button
            onClick={() => {
              setShowForm((v) => !v);
              setShowImport(false);
            }}
            className="btn-primary"
          >
            {showForm ? 'Close' : '+ New application'}
          </button>
        </div>
      </div>

      {showImport && (
        <BulkImportPanel
          onImported={() => {
            load();
            loadStats();
          }}
          onClose={() => setShowImport(false)}
        />
      )}

      {showForm && !editing && (
        <div className="card mb-8 p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink-900 dark:text-ink-50">
            New application
          </h2>
          <ApplicationForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {editing && (
        <div className="card mb-8 p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink-900 dark:text-ink-50">
            Edit application — <span className="text-ink-600 dark:text-ink-400">{editing.companyName}</span>
          </h2>
          <ApplicationForm initial={editing} onSubmit={handleUpdate} onCancel={() => setEditing(null)} />
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { s: ApplicationStatus.Applied, icon: <SendIcon /> },
          { s: ApplicationStatus.Interviewing, icon: <ChatIcon /> },
          { s: ApplicationStatus.Offer, icon: <TrophyIcon /> },
          { s: ApplicationStatus.Rejected, icon: <XCircleIcon /> }
        ].map(({ s, icon }) => {
          const active = statusFilter === s;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(active ? '' : s)}
              aria-pressed={active}
              className={`card group flex items-center gap-3 p-4 text-left transition-shadow hover:shadow-lift ${
                active ? 'ring-2 ring-offset-2 ring-offset-ink-50 dark:ring-offset-ink-950' : ''
              }`}
              style={active ? ({ ['--tw-ring-color' as string]: StatusHex[s] }) : undefined}
            >
              <span
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-105"
                style={{ background: `${StatusHex[s]}1f`, color: StatusHex[s] }}
              >
                {icon}
              </span>
              <span>
                <span className="block text-xs font-medium text-ink-500 dark:text-ink-400">
                  {StatusLabels[s]}
                </span>
                <span className="block text-2xl font-semibold tabular-nums text-ink-900 dark:text-ink-50">
                  {statusCount(s)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {stats && <StatusStrip stats={stats} active={statusFilter} onSelect={setStatusFilter} />}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company, position, or location…"
          className="input flex-1 min-w-[16rem]"
        />
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value === '' ? '' : (Number(e.target.value) as ApplicationStatus))
          }
          className="input w-auto"
        >
          <option value="">All statuses</option>
          {Object.entries(StatusLabels).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}

      <div ref={tableTop} className="card scroll-mt-24 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-ink-50 text-xs text-ink-500 dark:bg-ink-900/60 dark:text-ink-400">
            <tr>
              <th className="px-5 py-3 font-medium">Company</th>
              <th className="px-5 py-3 font-medium">Position</th>
              <th className="px-5 py-3 font-medium">Location</th>
              <th className="px-5 py-3 font-medium">Salary</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Applied</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-ink-400">
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center">
                  <EmptyIllustration />
                  {search || statusFilter !== '' ? (
                    <>
                      <div className="text-ink-700 dark:text-ink-200">Nothing matches this filter.</div>
                      <button
                        onClick={() => {
                          setSearch('');
                          setStatusFilter('');
                        }}
                        className="mt-2 text-sm font-medium text-accent-600 hover:text-accent-700 dark:text-accent-400"
                      >
                        Clear filters
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="text-ink-700 dark:text-ink-200">No applications yet.</div>
                      <div className="mt-1 text-sm text-ink-500 dark:text-ink-400">
                        Add one with <b className="font-medium text-ink-900 dark:text-ink-100">New application</b>, or bring in a spreadsheet with <b className="font-medium text-ink-900 dark:text-ink-100">Import CSV</b>.
                      </div>
                    </>
                  )}
                </td>
              </tr>
            ) : (
              items.map((a) => (
                <tr
                  key={a.id}
                  className="transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-850/60"
                >
                  <td className="px-5 py-4 font-medium text-ink-900 dark:text-ink-100">
                    <span className="flex items-center gap-3">
                      <Monogram name={a.companyName} />
                      {a.companyName || <span className="italic text-ink-400 dark:text-ink-500">No company</span>}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-ink-700 dark:text-ink-300">{a.position}</td>
                  <td className="px-5 py-4 text-ink-600 dark:text-ink-400">{a.location ?? '—'}</td>
                  <td className="px-5 py-4 tabular-nums text-ink-600 dark:text-ink-400">
                    {formatSalary(a)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-5 py-4 tabular-nums text-ink-600 dark:text-ink-400">
                    {new Date(a.appliedOn).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => {
                          setEditing(a);
                          setShowForm(false);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="text-xs font-medium text-accent-600 transition-colors hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(a.id)}
                        className="text-xs font-medium text-ink-500 transition-colors hover:text-rose-600 dark:text-ink-400 dark:hover:text-rose-400"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={total}
          totalPages={totalPages}
          onPageChange={(p) => {
            setPage(p);
            tableTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          onPageSizeChange={setPageSize}
        />
      </div>
    </Layout>
  );
}

function formatSalary(a: JobApplication): string {
  if (a.salaryMin == null && a.salaryMax == null) return '—';
  const fmt = (n: number) =>
    n >= 1000 ? `$${(n / 1000).toFixed(0)}k` : `$${n}`;
  if (a.salaryMin != null && a.salaryMax != null)
    return `${fmt(a.salaryMin)} – ${fmt(a.salaryMax)}`;
  return fmt((a.salaryMin ?? a.salaryMax) as number);
}

function Monogram({ name }: { name: string }) {
  const hue = companyHue(name || '?');
  return (
    <span
      aria-hidden
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold"
      style={{ background: `hsl(${hue} 70% 50% / 0.14)`, color: `hsl(${hue} 60% 42%)` }}
    >
      {(name || '?').trim()[0]?.toUpperCase()}
    </span>
  );
}

/** A small stack of job cards waiting to be filed. */
function EmptyIllustration() {
  return (
    <svg viewBox="0 0 160 96" className="mx-auto mb-4 h-24 w-40" aria-hidden>
      <rect x="34" y="22" width="92" height="56" rx="8" className="fill-ink-100 dark:fill-ink-800" transform="rotate(-6 80 50)" />
      <rect x="34" y="20" width="92" height="56" rx="8" className="fill-white stroke-ink-200 dark:fill-ink-900 dark:stroke-ink-700" strokeWidth="1.5" />
      <rect x="44" y="30" width="18" height="18" rx="4" fill="#8b5cf6" opacity="0.2" />
      <rect x="68" y="32" width="44" height="5" rx="2.5" className="fill-ink-200 dark:fill-ink-700" />
      <rect x="68" y="41" width="30" height="4" rx="2" className="fill-ink-100 dark:fill-ink-800" />
      <rect x="44" y="58" width="34" height="8" rx="4" fill="#3b82f6" opacity="0.25" />
      <circle cx="128" cy="22" r="11" fill="#E9A23B" />
      <path d="M128 17v10M123 22h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
