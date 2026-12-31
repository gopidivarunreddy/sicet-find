import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Download,
  FilePlus2,
  Home,
  LayoutDashboard,
  LogIn,
  PackageSearch,
  RefreshCw,
  ShieldAlert,
  User,
  WifiOff,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface NavigationChromeProps {
  sidebarCollapsed: boolean;
}

export const DesktopSidebar: React.FC<NavigationChromeProps> = ({ sidebarCollapsed }) => {
  const { currentUser } = useApp();

  const navItems = [
    { to: '/', label: 'Campus Home', icon: Home },
    { to: '/dashboard', label: 'Student Hub', icon: LayoutDashboard },
    { to: '/browse', label: 'Browse & Search', icon: Compass },
    { to: '/report/lost', label: 'Report Lost', icon: AlertCircle },
    { to: '/report/found', label: 'Report Found', icon: FilePlus2 },
    { to: '/profile', label: 'Profile & Settings', icon: User },
    ...(currentUser?.role === 'admin' || currentUser?.role === 'faculty'
      ? [{ to: '/admin', label: 'Admin & Moderation', icon: ShieldAlert }]
      : []),
    { to: '/auth', label: currentUser ? 'Switch Role / Auth' : 'Sign In / Register', icon: LogIn }
  ];

  return (
    <aside
      className={`hidden lg:flex flex-col shrink-0 transition-all duration-200 ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="glass-card sticky top-20 flex flex-col gap-1.5 p-3">
        <div className={`px-2 py-1.5 ${sidebarCollapsed ? 'text-center' : ''}`}>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {sidebarCollapsed ? 'NAV' : 'SICET Campus Network'}
          </span>
        </div>

        <nav className="space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 via-emerald-500/15 to-transparent text-cyan-700 border border-cyan-500/35 shadow-sm dark:text-cyan-300'
                    : 'text-slate-700 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10'
                } ${sidebarCollapsed ? 'justify-center px-2' : ''}`
              }
              title={label}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Pinned Profile Card inside Sidebar */}
        {!sidebarCollapsed && currentUser && (
          <div className="mt-3">
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-xl border border-slate-200/70 bg-white/60 p-2.5 transition hover:border-cyan-500/40 dark:border-white/10 dark:bg-white/5"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-emerald-500 text-xs font-bold text-slate-950">
                {currentUser.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                  {currentUser.name}
                </p>
                <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                  {currentUser.rollNumber} • {currentUser.role.toUpperCase()}
                </p>
              </div>
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
};

export const MobileBottomDock: React.FC = () => {
  const { currentUser } = useApp();

  const dockItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/browse', label: 'Browse', icon: PackageSearch },
    { to: '/report/found', label: 'Found', icon: FilePlus2 },
    { to: '/dashboard', label: 'Hub', icon: LayoutDashboard },
    {
      to: currentUser?.role === 'admin' ? '/admin' : '/profile',
      label: currentUser?.role === 'admin' ? 'Admin' : 'Profile',
      icon: currentUser?.role === 'admin' ? ShieldAlert : User
    }
  ];

  return (
    <nav
      aria-label="Mobile Navigation Dock"
      className="fixed bottom-3 left-1/2 z-40 flex w-[94%] max-w-md -translate-x-1/2 items-center justify-around rounded-2xl border border-slate-300/70 bg-white/85 px-2 py-2 shadow-xl backdrop-blur-xl dark:border-white/20 dark:bg-slate-900/80 lg:hidden"
    >
      {dockItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
              isActive
                ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`
          }
        >
          <Icon className="h-4 w-4" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export const GlobalBannersAndToast: React.FC = () => {
  const {
    effectiveOnline,
    outbox,
    isSyncingOutbox,
    syncOutboxNow,
    canInstallPwa,
    isAppInstalled,
    triggerPwaInstall,
    toast,
    dismissToast
  } = useApp();

  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);

  return (
    <>
      {/* Offline / Pending Sync Outbox Frosted Banner */}
      {(!effectiveOnline || outbox.length > 0) && (
        <div
          data-testid="offline-sync-banner"
          className="mx-auto mt-3 max-w-[1440px] px-3 sm:px-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-xs backdrop-blur-xl dark:bg-amber-500/10">
            <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
              <WifiOff className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <div>
                <span className="font-bold">
                  {!effectiveOnline
                    ? 'Saved Offline — Will auto-sync when signal returns'
                    : `${outbox.length} Offline Report(s) Ready to Sync`}
                </span>
                <span className="ml-2 hidden sm:inline opacity-85">
                  ({outbox.length} item{outbox.length === 1 ? '' : 's'} queued in local Pending Sync Outbox)
                </span>
              </div>
            </div>

            {effectiveOnline && outbox.length > 0 && (
              <button
                type="button"
                onClick={syncOutboxNow}
                disabled={isSyncingOutbox}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
              >
                <RefreshCw className={`h-3 w-3 ${isSyncingOutbox ? 'animate-spin' : ''}`} />
                Auto-Sync Now
              </button>
            )}
          </div>
        </div>
      )}

      {/* Custom Mobile Install App / Add to Home Screen Banner */}
      {!isAppInstalled && !installBannerDismissed && (
        <div className="mx-auto mt-2 max-w-[1440px] px-3 sm:px-6 md:hidden">
          <div className="glass-card flex items-center justify-between gap-2 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/brand/icon-192.png"
                alt="SICET Find"
                className="h-8 w-8 rounded-lg"
              />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Install SICET Find App
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Opens in &lt;0.5s inside campus jammer zones
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={triggerPwaInstall}
                className="btn-gradient px-3 py-1.5 text-[11px]"
              >
                <Download className="h-3 w-3" /> {canInstallPwa ? 'Install' : 'Add'}
              </button>
              <button
                type="button"
                onClick={() => setInstallBannerDismissed(true)}
                aria-label="Dismiss install banner"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Floating Toast */}
      {toast && (
        <div className="fixed right-4 top-20 z-50 w-[92%] max-w-sm">
          <div
            className={`glass-card flex items-start gap-3 p-3.5 border ${
              toast.variant === 'success'
                ? 'border-emerald-500/45'
                : toast.variant === 'warning'
                ? 'border-amber-500/45'
                : toast.variant === 'error'
                ? 'border-rose-500/45'
                : 'border-cyan-500/45'
            }`}
          >
            {toast.variant === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
            ) : toast.variant === 'warning' ? (
              <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            ) : (
              <AlertCircle
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  toast.variant === 'error' ? 'text-rose-500' : 'text-cyan-500'
                }`}
              />
            )}
            <div className="flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Close notification"
              className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const AppFooter: React.FC = () => (
  <footer className="mx-auto mt-12 mb-20 lg:mb-8 max-w-[1440px] px-3 sm:px-6">
    <div className="glass-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-600 dark:text-slate-400">
      <div className="flex items-center gap-2.5">
        <img src="/assets/brand/sicet-find-navbar.svg" alt="SICET Find" className="h-6 w-6 rounded-md" />
        <span>
          <strong className="text-slate-900 dark:text-white">SICET Find</strong> • Sri Indu College of
          Engineering &amp; Technology (Sheriguda, Ibrahimpatnam)
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/browse" className="hover:text-cyan-500 transition">
          Campus Feed
        </Link>
        <Link to="/report/lost" className="hover:text-cyan-500 transition">
          Report Lost
        </Link>
        <Link to="/report/found" className="hover:text-cyan-500 transition">
          Report Found
        </Link>
      </div>
    </div>
  </footer>
);
