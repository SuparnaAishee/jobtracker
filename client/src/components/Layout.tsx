import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { Logo } from './Logo';

type NavItem = { to: string; label: string; icon: ReactNode };

const NAV: NavItem[] = [
  {
    to: '/dashboard',
    label: 'Pipeline',
    icon: <path d="M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v5h-4z" />
  },
  {
    to: '/analytics',
    label: 'Analytics',
    icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  },
  {
    to: '/assistant',
    label: 'AI assistant',
    icon: (
      <>
        <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
        <path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z" />
      </>
    )
  },
  {
    to: '/prep',
    label: 'Interview prep',
    icon: (
      <>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </>
    )
  },
  {
    to: '/settings',
    label: 'Settings',
    icon: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
      </>
    )
  }
];

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const signOut = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.displayName ?? user?.email ?? '?')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');

  return (
    <div className="min-h-screen bg-ink-50 text-ink-900 transition-colors dark:bg-ink-950 dark:text-ink-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-ink-200/80 bg-white dark:border-ink-800 dark:bg-ink-900/60 lg:flex">
        <div className="flex h-16 items-center px-5">
          <Logo to="/" />
        </div>
        <nav aria-label="Main" className="flex-1 space-y-0.5 px-3 py-4">
          {NAV.map((item) => (
            <SideLink key={item.to} item={item} />
          ))}
        </nav>
        <div className="px-3 pb-3">
          <HomeLink />
        </div>
        {user && (
          <div className="border-t border-ink-200/80 p-3 dark:border-ink-800">
            <div className="flex items-center gap-3 rounded-lg px-2 py-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-100 text-xs font-semibold text-accent-800 dark:bg-accent-500/15 dark:text-accent-300">
                {initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink-900 dark:text-ink-100">
                  {user.displayName}
                </span>
                <span className="block truncate text-xs text-ink-500 dark:text-ink-400">{user.email}</span>
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2 px-2">
              <ThemeToggle />
              <button onClick={signOut} className="btn-ghost h-9 flex-1">
                Sign out
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 border-b border-ink-200/80 bg-white/90 backdrop-blur-md dark:border-ink-800 dark:bg-ink-950/90 lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Logo to="/" size="sm" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-700 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-200"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-nav" aria-label="Main" className="space-y-0.5 border-t border-ink-200/80 px-3 py-3 dark:border-ink-800 animate-fade-in">
            {NAV.map((item) => (
              <SideLink key={item.to} item={item} />
            ))}
            <HomeLink />
            {user && (
              <button
                onClick={signOut}
                className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-ink-600 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-850"
              >
                Sign out {user.displayName}
              </button>
            )}
          </nav>
        )}
      </header>

      <div className="lg:pl-60">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12 animate-fade-in">{children}</main>
      </div>
    </div>
  );
}

function SideLink({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-accent-50 text-accent-800 dark:bg-accent-500/10 dark:text-accent-300'
            : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-850 dark:hover:text-ink-100'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <svg
            viewBox="0 0 24 24"
            className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-accent-600 dark:text-accent-400' : 'text-ink-400 group-hover:text-ink-600 dark:text-ink-500 dark:group-hover:text-ink-300'}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            {item.icon}
          </svg>
          {item.label}
        </>
      )}
    </NavLink>
  );
}

function HomeLink() {
  return (
    <Link
      to="/"
      className="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-850 dark:hover:text-ink-100"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px] shrink-0 text-ink-400 group-hover:text-ink-600 dark:text-ink-500 dark:group-hover:text-ink-300"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M3 11.5 12 4l9 7.5" />
        <path d="M5.5 9.5V20h13V9.5" />
        <path d="M10 20v-5h4v5" />
      </svg>
      Home page
    </Link>
  );
}
