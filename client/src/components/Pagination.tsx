const PAGE_SIZES = [10, 25, 50];

/** Page numbers to show: always first and last, a window around the current page, gaps as null. */
function pageList(page: number, totalPages: number): (number | null)[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (page >= totalPages - 2) [totalPages - 3, totalPages - 2, totalPages - 1].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(null);
    out.push(p);
  });
  return out;
}

export function Pagination({
  page,
  pageSize,
  totalItems,
  totalPages,
  onPageChange,
  onPageSizeChange,
  noun = 'applications'
}: {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  noun?: string;
}) {
  if (totalItems === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);
  const arrow = 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition-colors hover:bg-ink-50 hover:text-ink-900 disabled:pointer-events-none disabled:opacity-40 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300 dark:hover:bg-ink-850';

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col gap-4 border-t border-ink-200/80 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between dark:border-ink-800"
    >
      <div className="flex items-center gap-4 text-ink-600 dark:text-ink-400">
        <p className="tabular-nums">
          Showing <span className="font-medium text-ink-900 dark:text-ink-100">{from}–{to}</span> of{' '}
          <span className="font-medium text-ink-900 dark:text-ink-100">{totalItems}</span> {noun}
        </p>
        <label className="flex items-center gap-2">
          <span className="hidden sm:inline">Rows</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-lg border border-ink-200 bg-white py-1.5 pl-2 pr-7 text-sm text-ink-900 focus:border-accent-500 focus:outline-none dark:border-ink-800 dark:bg-ink-900 dark:text-ink-100"
            aria-label="Rows per page"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <button type="button" className={arrow} onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M10 3 5 8l5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {pageList(page, totalPages).map((p, i) =>
            p === null ? (
              <span key={`gap-${i}`} className="w-6 text-center text-ink-400" aria-hidden>
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? 'page' : undefined}
                aria-label={`Page ${p}`}
                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 tabular-nums transition-colors ${
                  p === page
                    ? 'bg-accent-600 font-medium text-white dark:bg-accent-500'
                    : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-850 dark:hover:text-ink-50'
                }`}
              >
                {p}
              </button>
            )
          )}
          <button type="button" className={arrow} onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="m6 3 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </nav>
  );
}
