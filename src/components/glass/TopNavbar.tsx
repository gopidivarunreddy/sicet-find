import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Menu,
  Moon,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
  Wifi,
  WifiOff,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface TopNavbarProps {
  onToggleSidebar: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ onToggleSidebar }) => {
  const {
    theme,
    toggleTheme,
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    effectiveOnline,
    isJammerSimulated,
    isBrowserOnline,
    toggleJammerMode,
    outbox,
    isSyncingOutbox,
    syncOutboxNow,
    globalSearch,
    setGlobalSearch
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const [syncMenuOpen, setSyncMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const syncRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (syncRef.current && !syncRef.current.contains(e.target as Node)) setSyncMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (location.pathname !== '/browse') {
      navigate('/browse');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/65">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2.5 px-3 sm:gap-4 sm:px-6">
        {/* Sidebar toggle + Brand Logo */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle Navigation Sidebar"
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/60 text-slate-700 transition hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 lg:inline-flex"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link to="/" className="flex items-center gap-2.5 group">
            <img
              src="/assets/brand/sicet-find-navbar.svg"
              alt="SICET Find Logo"
              className="h-9 w-9 shrink-0 rounded-xl shadow-sm transition-transform group-hover:scale-105"
            />
            <div className="hidden leading-tight sm:block">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  SICET Find
                </span>
                <span className="rounded-full bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-700 dark:text-cyan-300">
                  PWA
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Sri Indu Campus Recovery
              </p>
            </div>
          </Link>
        </div>

        {/* Global Pill Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative mx-auto flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search ID card, roll no (23E41A...), calculator..."
            aria-label="Global Campus Search"
            className="w-full rounded-full border border-slate-300/70 bg-white/85 py-2 pl-9 pr-8 text-xs sm:text-sm text-slate-900 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-white/15 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-400"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Live Network Sync Pill */}
          <div className="relative" ref={syncRef}>
            <button
              type="button"
              onClick={() => setSyncMenuOpen((o) => !o)}
              data-testid="network-sync-pill"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition ${
                effectiveOnline
                  ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300'
                  : 'border-amber-500/45 bg-amber-500/15 text-amber-800 hover:bg-amber-500/25 dark:text-amber-300'
              }`}
              title="Click to inspect sync status or simulate campus jammer mode"
            >
              {effectiveOnline ? (
                <Wifi className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 shrink-0 animate-pulse" />
              )}
              <span className="hidden md:inline">
                {effectiveOnline ? 'Live Campus Sync' : 'Jammer / Offline Mode'}
              </span>
              <span className="md:hidden">{effectiveOnline ? 'Live' : 'Offline'}</span>
              {outbox.length > 0 && (
                <span className="ml-0.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                  {outbox.length}
                </span>
              )}
            </button>

            {syncMenuOpen && (
              <div className="glass-card absolute right-0 mt-2 w-72 p-4 z-50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Jammer Resilience Engine
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      effectiveOnline
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                        : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {effectiveOnline ? 'ONLINE' : 'OFFLINE READY'}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                  {effectiveOnline
                    ? 'Connected across SICET campus network. Auto-sync & IndexedDB cache armed.'
                    : !isBrowserOnline
                    ? 'Browser network offline. Reports save locally & auto-sync when signal returns.'
                    : 'Simulated campus jammer zone active. Reports queue in Pending Sync Outbox.'}
                </p>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-100/80 px-3 py-2 text-xs dark:bg-white/5">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    Pending Sync Outbox
                  </span>
                  <span className="font-bold text-cyan-600 dark:text-cyan-300">
                    {outbox.length} queued
                  </span>
                </div>

                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toggleJammerMode();
                    }}
                    data-testid="toggle-jammer-btn"
                    className="btn-glass w-full justify-center text-xs"
                  >
                    {isJammerSimulated ? (
                      <>
                        <Wifi className="h-3.5 w-3.5 text-emerald-500" /> Exit Jammer Simulation
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-3.5 w-3.5 text-amber-500" /> Simulate Campus Jammer Mode
                      </>
                    )}
                  </button>

                  {outbox.length > 0 && effectiveOnline && (
                    <button
                      type="button"
                      onClick={() => syncOutboxNow()}
                      disabled={isSyncingOutbox}
                      className="btn-gradient w-full justify-center text-xs py-2"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isSyncingOutbox ? 'animate-spin' : ''}`} />
                      {isSyncingOutbox ? 'Syncing...' : 'Sync Queued Reports Now'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Instant Theme Switcher: Midnight Crystal Glass <-> Liquid Light Glass */}
          <button
            type="button"
            onClick={toggleTheme}
            data-testid="theme-toggle-btn"
            aria-label={
              theme === 'midnight'
                ? 'Switch to Liquid Light Glass (Sun-Readable)'
                : 'Switch to Midnight Crystal Glass'
            }
            title={
              theme === 'midnight'
                ? 'Midnight Crystal Glass — Switch to Liquid Light Glass'
                : 'Liquid Light Glass — Switch to Midnight Crystal Glass'
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/70 px-2.5 text-xs font-semibold text-slate-700 transition hover:border-cyan-500/45 dark:border-white/15 dark:bg-white/10 dark:text-slate-100"
          >
            {theme === 'midnight' ? (
              <>
                <Sun className="h-4 w-4 text-amber-300" />
                <span className="hidden xl:inline">Light Glass</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-indigo-600" />
                <span className="hidden xl:inline">Midnight Glass</span>
              </>
            )}
          </button>

          {/* Notifications Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/80 bg-white/70 text-slate-700 transition hover:border-cyan-500/45 dark:border-white/15 dark:bg-white/10 dark:text-slate-100"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="glass-card absolute right-0 mt-2 w-80 max-w-[90vw] p-3.5 z-50">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Campus Alerts ({unreadCount} unread)
                  </h3>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-600 hover:underline dark:text-cyan-300"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.relatedItemId) navigate(`/items/${n.relatedItemId}`);
                        }}
                        className={`w-full rounded-xl p-2.5 text-left transition ${
                          n.read
                            ? 'bg-slate-100/60 opacity-75 dark:bg-white/5'
                            : 'border border-cyan-500/30 bg-cyan-500/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 dark:text-white">
                            {n.title}
                          </span>
                          {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-400" />}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                          {n.message}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Account / Auth CTA */}
          {currentUser ? (
            <Link
              to="/profile"
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/75 py-1 pl-1.5 pr-3 text-xs font-semibold text-slate-800 transition hover:border-cyan-500/50 dark:border-white/15 dark:bg-white/10 dark:text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-emerald-500 text-xs font-bold text-slate-950">
                {currentUser.name.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[100px] truncate">{currentUser.name}</span>
              <span className="rounded-full bg-violet-500/20 px-1.5 py-0.5 text-[10px] uppercase text-violet-700 dark:text-violet-300">
                {currentUser.role}
              </span>
            </Link>
          ) : (
            <Link to="/auth" className="btn-gradient py-1.5 px-3.5 text-xs">
              <ShieldCheck className="h-3.5 w-3.5" /> Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
