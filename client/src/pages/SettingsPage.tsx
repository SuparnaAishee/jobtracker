import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Layout } from '../components/Layout';
import * as users from '../api/users';
import * as resumes from '../api/resumes';
import * as stats from '../api/stats';
import * as reviewsApi from '../api/reviews';
import { Stars } from '../components/Stars';
import { HttpError } from '../api/client';
import { ApplicationStatus } from '../types';
import { StatusHex, companyHue } from '../lib/statusColors';

/** Mirrors the server rule in UserProfileService. */
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,62}[a-z0-9])?$/;

const suggestSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

const errorText = (err: unknown) =>
  err instanceof HttpError
    ? err.body?.errors
      ? Object.values(err.body.errors).flat().join(' ')
      : err.body?.detail ?? err.body?.title ?? err.message
    : err instanceof Error
      ? err.message
      : 'Something went wrong.';

export function SettingsPage() {
  const [profile, setProfile] = useState<users.UserProfile | null>(null);
  const [myStats, setMyStats] = useState<stats.StatsResponse | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  useEffect(() => {
    users.me().then(setProfile).catch((e) => setLoadErr(errorText(e)));
    stats.myStats().then(setMyStats).catch(() => {});
  }, []);

  return (
    <Layout>
      {profile ? <ProfileHeader profile={profile} /> : <div className="mb-8 h-20" />}

      {loadErr && <ErrorBox>{loadErr}</ErrorBox>}

      <div className="grid gap-6">
        {profile && <PublicProfileCard profile={profile} stats={myStats} onSaved={setProfile} />}
        <ResumesCard />
        <ReviewsModerationCard />
      </div>
    </Layout>
  );
}

/* --------------------------------------------------------------- header */

function ProfileHeader({ profile }: { profile: users.UserProfile }) {
  const hue = companyHue(profile.displayName || profile.email);
  return (
    <div className="mb-8 flex items-center gap-5">
      <span
        className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-semibold text-white shadow-lift"
        style={{ background: `linear-gradient(135deg, hsl(${hue} 65% 55%), hsl(${(hue + 40) % 360} 65% 45%))` }}
        aria-hidden
      >
        {(profile.displayName || profile.email)[0]?.toUpperCase()}
      </span>
      <div className="min-w-0">
        <h1 className="truncate text-3xl font-semibold tracking-tight text-ink-900 dark:text-ink-50">
          {profile.displayName}
        </h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-500 dark:text-ink-400">
          {profile.email}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
              profile.isPublic
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${profile.isPublic ? 'bg-emerald-500' : 'bg-ink-400'}`} />
            {profile.isPublic ? 'Public profile on' : 'Private'}
          </span>
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------- public profile */

function PublicProfileCard({
  profile,
  stats: s,
  onSaved
}: {
  profile: users.UserProfile;
  stats: stats.StatsResponse | null;
  onSaved: (p: users.UserProfile) => void;
}) {
  const [isPublic, setIsPublic] = useState(profile.isPublic);
  // What the form last matched on the server; the suggested handle alone doesn't count as an edit.
  const [baseline, setBaseline] = useState(() => ({
    isPublic: profile.isPublic,
    slug: profile.publicSlug ?? suggestSlug(profile.displayName)
  }));
  const [slug, setSlug] = useState(baseline.slug);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const slugOk = SLUG_RE.test(slug);
  const dirty = isPublic !== baseline.isPublic || slug !== baseline.slug;
  const blocked = (!!slug && !slugOk) || (isPublic && !slug);
  const url = `${window.location.origin}/u/${slug || 'your-handle'}`;
  const live = profile.isPublic && !!profile.publicSlug;

  const save = async () => {
    if (blocked) return;
    setSaving(true);
    setErr(null);
    try {
      const next = await users.updatePublicProfile(isPublic, slug.trim() || null);
      onSaved(next);
      setBaseline({ isPublic: next.isPublic, slug: next.publicSlug ?? slug });
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/u/${profile.publicSlug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable — the link is still visible to copy by hand */
    }
  };

  return (
    <section className="card overflow-hidden">
      <div className="grid lg:grid-cols-[1fr_1.1fr]">
        {/* Controls */}
        <div className="p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-50">Public profile</h2>
          <p className="mt-1 text-sm text-ink-600 dark:text-ink-400">
            Share your progress with a link. Visitors see your numbers, never the companies or notes.
          </p>

          <button
            type="button"
            role="switch"
            aria-checked={isPublic}
            onClick={() => setIsPublic(!isPublic)}
            className="mt-6 flex w-full items-center justify-between gap-4 rounded-xl border border-ink-200 p-4 text-left transition-colors hover:border-ink-300 dark:border-ink-800 dark:hover:border-ink-700"
          >
            <span>
              <span className="block text-sm font-medium text-ink-900 dark:text-ink-100">
                {isPublic ? 'Anyone with the link can view' : 'Only you can see your stats'}
              </span>
              <span className="block text-xs text-ink-500 dark:text-ink-400">
                {isPublic ? 'Turn off any time; the link stops working.' : 'Turn on to get a shareable link.'}
              </span>
            </span>
            <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${isPublic ? 'bg-accent-600' : 'bg-ink-300 dark:bg-ink-700'}`}>
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all duration-200 ${isPublic ? 'left-6' : 'left-1'}`} />
            </span>
          </button>

          <label className="mt-5 block">
            <span className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-200">Your handle</span>
            <div
              className={`flex items-stretch overflow-hidden rounded-md border transition-colors focus-within:ring-1 ${
                slug && !slugOk
                  ? 'border-rose-300 focus-within:ring-rose-400 dark:border-rose-500/50'
                  : 'border-ink-200 focus-within:border-accent-500 focus-within:ring-accent-500 dark:border-ink-800'
              }`}
            >
              <span className="inline-flex items-center bg-ink-50 px-3 text-sm text-ink-500 dark:bg-ink-950">/u/</span>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                className="w-full bg-white px-3 py-2 text-sm text-ink-900 outline-none dark:bg-ink-900 dark:text-ink-100"
                placeholder="your-handle"
                spellCheck={false}
                aria-invalid={!!slug && !slugOk}
                aria-describedby="slug-help"
              />
            </div>
            <span
              id="slug-help"
              className={`mt-1.5 block text-xs ${slug && !slugOk ? 'text-rose-600 dark:text-rose-400' : 'text-ink-500 dark:text-ink-400'}`}
            >
              {slug && !slugOk
                ? 'Use 3–64 lowercase letters, numbers or hyphens, not starting or ending with a hyphen.'
                : 'Lowercase letters, numbers and hyphens.'}
            </span>
          </label>

          {err && <ErrorBox>{err}</ErrorBox>}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={save}
              disabled={saving || !dirty || blocked}
              className="btn-primary"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            {saved && (
              <span className="animate-fade-in text-sm font-medium text-emerald-600 dark:text-emerald-400">✓ Saved</span>
            )}
          </div>

          {live && (
            <div className="mt-6 flex flex-wrap items-center gap-2 rounded-lg bg-ink-50 p-3 dark:bg-ink-950">
              <span className="min-w-0 flex-1 truncate text-sm text-ink-700 dark:text-ink-300">
                {window.location.host}/u/{profile.publicSlug}
              </span>
              <button onClick={copy} className="btn-ghost px-2.5 py-1 text-xs">
                {copied ? 'Copied' : 'Copy link'}
              </button>
              <a
                href={`/u/${profile.publicSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost px-2.5 py-1 text-xs"
              >
                Open page
              </a>
            </div>
          )}
        </div>

        {/* Live preview */}
        <div className="relative border-t border-ink-100 bg-ink-50/70 p-6 sm:p-8 lg:border-l lg:border-t-0 dark:border-ink-800 dark:bg-ink-950/40">
          <p className="mb-3 text-xs font-medium text-ink-500 dark:text-ink-400">What visitors see</p>
          <PreviewCard stats={s} slug={slug} url={url} on={isPublic} />
        </div>
      </div>
    </section>
  );
}

function PreviewCard({ stats: s, slug, url, on }: { stats: stats.StatsResponse | null; slug: string; url: string; on: boolean }) {
  const rows = [
    { label: 'Applied', value: s?.funnel.applied ?? 0, color: StatusHex[ApplicationStatus.Applied] },
    { label: 'Screening', value: s?.funnel.screening ?? 0, color: StatusHex[ApplicationStatus.Screening] },
    { label: 'Interviewing', value: s?.funnel.interviewing ?? 0, color: StatusHex[ApplicationStatus.Interviewing] },
    { label: 'Offer', value: (s?.funnel.offer ?? 0) + (s?.funnel.accepted ?? 0), color: StatusHex[ApplicationStatus.Offer] }
  ];
  const max = Math.max(1, ...rows.map((r) => r.value));
  const pct = (v: number | null | undefined) => (v == null ? '—' : `${Math.round(v * 100)}%`);

  return (
    <div className="relative">
      <div
        className={`overflow-hidden rounded-xl border border-ink-200 bg-white shadow-lift transition-all duration-500 dark:border-ink-700 dark:bg-ink-900 ${
          on ? '' : 'scale-[0.97] opacity-50 blur-[1.5px] grayscale'
        }`}
        aria-hidden={!on}
      >
        <div className="flex items-center gap-2 border-b border-ink-100 bg-ink-50 px-3 py-2 dark:border-ink-800 dark:bg-ink-950">
          <span className="flex gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-400/70" />
            <span className="h-2 w-2 rounded-full bg-amber-400/70" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
          </span>
          <span className="truncate rounded bg-white px-2 py-0.5 text-[11px] text-ink-500 dark:bg-ink-900">{url}</span>
        </div>

        <div className="p-5">
          <p className="text-lg font-semibold text-ink-900 dark:text-ink-50">@{slug || 'your-handle'}</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { l: 'Tracked', v: s ? String(s.total) : '—' },
              { l: 'Interview rate', v: pct(s?.interviewRate) },
              { l: 'Offer rate', v: pct(s?.offerRate) }
            ].map((k) => (
              <div key={k.l} className="rounded-lg bg-ink-50 p-2.5 dark:bg-ink-950">
                <div className="text-lg font-semibold tabular-nums text-ink-900 dark:text-ink-50">{k.v}</div>
                <div className="text-[11px] text-ink-500">{k.l}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {rows.map((r) => (
              <div key={r.label}>
                <div className="mb-0.5 flex justify-between text-[11px]">
                  <span className="text-ink-600 dark:text-ink-300">{r.label}</span>
                  <span className="tabular-nums text-ink-500">{r.value}</span>
                </div>
                <div className="h-1.5 rounded-full bg-ink-100 dark:bg-ink-800">
                  <div
                    className="h-full rounded-full transition-[width] duration-700 ease-out"
                    style={{ width: on ? `${Math.max(3, (r.value / max) * 100)}%` : '0%', background: r.color }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-ink-400">
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            Company names, roles and notes are never shown.
          </p>
        </div>
      </div>

      {!on && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="animate-fade-in rounded-full bg-ink-900 px-4 py-2 text-sm font-medium text-white shadow-lift dark:bg-ink-100 dark:text-ink-900">
            Private: no one can see this
          </span>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- resumes */

const FILE_TYPES: Record<string, { label: string; color: string }> = {
  pdf: { label: 'PDF', color: '#ef4444' },
  doc: { label: 'DOC', color: '#2563eb' },
  docx: { label: 'DOCX', color: '#2563eb' },
  txt: { label: 'TXT', color: '#64748b' },
  md: { label: 'MD', color: '#0f766e' }
};
const ACCEPT = '.pdf,.doc,.docx,.txt,.md';
const MAX_BYTES = 5 * 1024 * 1024;

const fileType = (name: string) => FILE_TYPES[name.split('.').pop()?.toLowerCase() ?? ''] ?? { label: 'FILE', color: '#64748b' };
const fmtSize = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

function ResumesCard() {
  const [list, setList] = useState<resumes.Resume[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const reload = () => resumes.list().then(setList).catch((e) => setErr(errorText(e)));
  useEffect(() => {
    reload();
  }, []);

  const pick = (f: File | undefined) => {
    setErr(null);
    if (!f) return;
    if (!FILE_TYPES[f.name.split('.').pop()?.toLowerCase() ?? '']) {
      setErr('Choose a PDF, DOC, DOCX, TXT or MD file.');
      return;
    }
    if (f.size > MAX_BYTES) {
      setErr(`That file is ${fmtSize(f.size)}. The limit is 5 MB.`);
      return;
    }
    setFile(f);
    if (!label) setLabel(f.name.replace(/\.[^.]+$/, ''));
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files?.[0]);
  };

  const upload = async () => {
    if (!file) return;
    setUploading(true);
    setErr(null);
    try {
      const created = await resumes.upload(file, label.trim());
      setFile(null);
      setLabel('');
      if (input.current) input.current.value = '';
      setJustAdded(created.id);
      await reload();
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setUploading(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await resumes.remove(id);
      setConfirmId(null);
      await reload();
    } catch (e) {
      setErr(errorText(e));
    }
  };

  return (
    <section className="card p-6 sm:p-8">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-ink-900 dark:text-ink-50">Resumes</h2>
        <span className="text-sm text-ink-500 dark:text-ink-400">
          {list ? `${list.length} saved` : ''} · used by the AI assistant and interview prep
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* Upload */}
        <div>
          {!file ? (
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`flex h-full min-h-[11rem] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-all ${
                dragging
                  ? 'scale-[1.01] border-accent-500 bg-accent-50 dark:bg-accent-500/10'
                  : 'border-ink-200 hover:border-accent-400 hover:bg-ink-50 dark:border-ink-700 dark:hover:bg-ink-850'
              }`}
            >
              <span className={`inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent-500/10 text-accent-600 transition-transform dark:text-accent-400 ${dragging ? '-translate-y-1' : ''}`}>
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 16V4M7 9l5-5 5 5" />
                  <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                </svg>
              </span>
              <span className="text-sm font-medium text-ink-800 dark:text-ink-200">
                {dragging ? 'Drop to add it' : 'Drop a resume here, or click to choose'}
              </span>
              <span className="text-xs text-ink-500">PDF, DOC, DOCX, TXT or MD · up to 5 MB</span>
            </button>
          ) : (
            <div className="animate-fade-in flex h-full flex-col rounded-xl border border-ink-200 p-4 dark:border-ink-700">
              <div className="flex items-center gap-3">
                <FileTile name={file.name} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink-900 dark:text-ink-100">{file.name}</div>
                  <div className="text-xs text-ink-500">{fmtSize(file.size)}</div>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setLabel('');
                    if (input.current) input.current.value = '';
                  }}
                  className="text-xs font-medium text-ink-500 hover:text-ink-800 dark:hover:text-ink-200"
                >
                  Change
                </button>
              </div>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-200">Name it</span>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. Backend focused"
                  className="input"
                />
              </label>
              <button onClick={upload} disabled={uploading} className="btn-primary mt-4 self-start">
                {uploading ? 'Uploading…' : 'Upload resume'}
              </button>
            </div>
          )}
          <input ref={input} type="file" accept={ACCEPT} className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          {err && <ErrorBox>{err}</ErrorBox>}
        </div>

        {/* List */}
        <ul className="space-y-2">
          {list === null ? (
            [0, 1].map((i) => <li key={i} className="h-16 animate-pulse rounded-xl bg-ink-100 dark:bg-ink-850" />)
          ) : list.length === 0 ? (
            <li className="flex h-full min-h-[11rem] flex-col items-center justify-center rounded-xl bg-ink-50 p-6 text-center dark:bg-ink-950/50">
              <span className="text-sm font-medium text-ink-700 dark:text-ink-200">No resumes yet</span>
              <span className="mt-1 text-xs text-ink-500">Add one to unlock fit scores and tailored cover letters.</span>
            </li>
          ) : (
            list.map((r) => (
              <li
                key={r.id}
                data-reveal
                className={`group flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                  r.id === justAdded
                    ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/40 dark:bg-emerald-500/5'
                    : 'border-ink-100 hover:border-ink-200 dark:border-ink-800 dark:hover:border-ink-700'
                }`}
              >
                <FileTile name={r.originalFileName} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink-900 dark:text-ink-100">{r.label || r.originalFileName}</div>
                  <div className="truncate text-xs text-ink-500">
                    {fmtSize(r.sizeBytes)} · added {new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>
                {confirmId === r.id ? (
                  <div className="animate-fade-in flex shrink-0 items-center gap-2">
                    <span className="text-xs text-ink-600 dark:text-ink-300">Delete?</span>
                    <button onClick={() => remove(r.id)} className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-500">
                      Delete
                    </button>
                    <button onClick={() => setConfirmId(null)} className="btn-ghost px-2.5 py-1 text-xs">
                      Keep
                    </button>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100">
                    <a href={resumes.downloadUrl(r.id)} className="btn-ghost px-2.5 py-1 text-xs">
                      Download
                    </a>
                    <button
                      onClick={() => setConfirmId(r.id)}
                      className="rounded-md px-2.5 py-1 text-xs font-medium text-ink-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  );
}

function FileTile({ name }: { name: string }) {
  const t = fileType(name);
  return (
    <span
      className="relative inline-flex h-11 w-9 shrink-0 items-end justify-center rounded-md pb-1 text-[9px] font-bold tracking-wide text-white shadow-soft"
      style={{ background: t.color }}
      aria-hidden
    >
      <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-bl-md bg-white/40" />
      {t.label}
    </span>
  );
}

/* --------------------------------------------------------------- reviews */

type ReviewFilter = 'pending' | 'published';

/** Approve, hide or delete reviews. Renders nothing unless this account is a moderator. */
function ReviewsModerationCard() {
  const [allowed, setAllowed] = useState(false);
  const [items, setItems] = useState<reviewsApi.ModerationReview[] | null>(null);
  const [filter, setFilter] = useState<ReviewFilter>('pending');
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    reviewsApi
      .moderationAccess()
      .then(({ canModerate }) => {
        setAllowed(canModerate);
        if (canModerate) return reviewsApi.listForModeration().then(setItems);
      })
      .catch(() => {});
  }, []);

  if (!allowed) return null;

  const pending = items?.filter((r) => !r.isApproved) ?? [];
  const published = items?.filter((r) => r.isApproved) ?? [];
  const shown = filter === 'pending' ? pending : published;

  const run = async (id: string, action: () => Promise<reviewsApi.ModerationReview | void>) => {
    setBusy(id);
    setErr(null);
    try {
      const updated = await action();
      setItems((list) =>
        list ? (updated ? list.map((r) => (r.id === id ? updated : r)) : list.filter((r) => r.id !== id)) : list
      );
      setConfirmDelete(null);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(null);
    }
  };

  const tab = (key: ReviewFilter, label: string, count: number) => (
    <button
      type="button"
      role="tab"
      aria-selected={filter === key}
      onClick={() => setFilter(key)}
      className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
        filter === key
          ? 'bg-white text-ink-900 shadow-soft dark:bg-ink-700 dark:text-ink-50'
          : 'text-ink-600 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100'
      }`}
    >
      {label} <span className="tabular text-ink-400">{count}</span>
    </button>
  );

  return (
    <section className="card p-6 sm:p-8" aria-labelledby="moderation-title">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="moderation-title" className="text-lg font-semibold text-ink-900 dark:text-ink-50">Reviews</h2>
          <p className="mt-0.5 text-sm text-ink-500 dark:text-ink-400">
            Reviews from the home page. Nothing appears there until you publish it.
          </p>
        </div>
        <div role="tablist" aria-label="Review status" className="inline-flex gap-1 rounded-lg bg-ink-100 p-1 dark:bg-ink-850">
          {tab('pending', 'Waiting', pending.length)}
          {tab('published', 'Published', published.length)}
        </div>
      </div>

      {err && <ErrorBox>{err}</ErrorBox>}

      {!items ? (
        <div className="h-24 animate-pulse rounded-xl bg-ink-100 dark:bg-ink-800" />
      ) : shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-ink-200 px-4 py-8 text-center text-sm text-ink-500 dark:border-ink-700 dark:text-ink-400">
          {filter === 'pending' ? 'No reviews are waiting. New ones will show up here.' : 'Nothing is published yet.'}
        </p>
      ) : (
        <ul className="divide-y divide-ink-200 dark:divide-ink-800">
          {shown.map((r) => (
            <li key={r.id} className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 max-w-2xl">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars rating={r.rating} />
                  <span className="text-sm font-semibold text-ink-900 dark:text-ink-50">{r.name}</span>
                  {r.role && <span className="text-sm text-ink-500 dark:text-ink-400">{r.role}</span>}
                  <span className="text-xs text-ink-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-700 dark:text-ink-300">{r.comment}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                {confirmDelete === r.id ? (
                  <>
                    <button type="button" className="btn-ghost" onClick={() => setConfirmDelete(null)} disabled={busy === r.id}>
                      Keep
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center rounded-lg bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
                      onClick={() => run(r.id, () => reviewsApi.remove(r.id))}
                      disabled={busy === r.id}
                    >
                      Delete for good
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn-ghost" onClick={() => setConfirmDelete(r.id)} disabled={busy === r.id}>
                      Delete
                    </button>
                    {r.isApproved ? (
                      <button type="button" className="btn-ghost" onClick={() => run(r.id, () => reviewsApi.hide(r.id))} disabled={busy === r.id}>
                        Unpublish
                      </button>
                    ) : (
                      <button type="button" className="btn-primary" onClick={() => run(r.id, () => reviewsApi.approve(r.id))} disabled={busy === r.id}>
                        Publish
                      </button>
                    )}
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ErrorBox({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
      {children}
    </div>
  );
}
