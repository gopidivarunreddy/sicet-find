import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Database,
  HardDrive,
  Moon,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Sun,
  User
} from 'lucide-react';
import { SICET_DEPARTMENTS } from '../data/sicetConstants';
import { useApp } from '../context/AppContext';
import { estimateOfflineFootprint } from '../services/offlineSync';
import { ThemeMode } from '../types';

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    theme,
    setTheme,
    updateProfile,
    outbox,
    effectiveOnline,
    lastSyncedAt,
    syncOutboxNow,
    resetDemoWorkspace
  } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [rollNumber, setRollNumber] = useState(currentUser?.rollNumber || '');
  const [department, setDepartment] = useState(currentUser?.department || SICET_DEPARTMENTS[0]);
  const [yearOrDesignation, setYearOrDesignation] = useState(currentUser?.yearOrDesignation || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [preferredTheme, setPreferredTheme] = useState<ThemeMode>(
    currentUser?.preferredTheme || theme
  );
  const [footprint, setFootprint] = useState({ itemCount: 0, outboxCount: 0, approxKB: 0 });

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setRollNumber(currentUser.rollNumber);
      setDepartment(currentUser.department);
      setYearOrDesignation(currentUser.yearOrDesignation || '');
      setPhone(currentUser.phone || '');
      setPreferredTheme(currentUser.preferredTheme);
    }
  }, [currentUser]);

  useEffect(() => {
    estimateOfflineFootprint().then(setFootprint);
  }, [outbox.length]);

  if (!currentUser) {
    return (
      <div className="glass-card mx-auto max-w-lg p-8 text-center space-y-4">
        <User className="mx-auto h-10 w-10 text-cyan-500" />
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Sign in to Manage Your SICET Profile
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Use your SICET email or 1-Click Demo Mode to manage Roll Number, department, and theme
          preferences.
        </p>
        <Link to="/auth" className="btn-gradient text-xs">
          Go to Sign In / Demo Switcher
        </Link>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name,
      rollNumber: rollNumber.toUpperCase(),
      department,
      yearOrDesignation,
      phone,
      preferredTheme
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-500 text-xl font-black text-slate-950">
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {currentUser.name}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {currentUser.email} • Role:{' '}
              <span className="font-bold uppercase text-cyan-600 dark:text-cyan-300">
                {currentUser.role}
              </span>
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            currentUser.emailVerified
              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {currentUser.emailVerified ? 'Verified SICET Account' : 'Email Verification Pending'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile Form */}
        <form onSubmit={handleSave} className="glass-card p-6 space-y-4 lg:col-span-7">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            Profile &amp; Theme Preferences
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                SICET Roll Number / Staff ID
              </label>
              <input
                type="text"
                required
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value.toUpperCase())}
                className="glass-input font-mono uppercase"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Branch / Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="glass-input"
              >
                {SICET_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept} className="bg-slate-900 text-white">
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Year / Designation
              </label>
              <input
                type="text"
                value={yearOrDesignation}
                onChange={(e) => setYearOrDesignation(e.target.value)}
                placeholder="e.g. III Year B.Tech • Sec B"
                className="glass-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Phone Number (Always masked publicly until claim approval)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98480 XXXXX"
                className="glass-input"
              />
            </div>
          </div>

          {/* Default Theme Selector */}
          <div>
            <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
              Default Campus Glass Theme
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setPreferredTheme('midnight');
                  setTheme('midnight');
                }}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  preferredTheme === 'midnight'
                    ? 'border-cyan-500 bg-cyan-500/15'
                    : 'border-slate-300/60 bg-white/40 dark:border-white/10 dark:bg-white/5'
                }`}
              >
                <Moon className="h-5 w-5 text-cyan-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Midnight Crystal Glass
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Deep obsidian + 3D orbs
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPreferredTheme('light');
                  setTheme('light');
                }}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  preferredTheme === 'light'
                    ? 'border-cyan-500 bg-cyan-500/15'
                    : 'border-slate-300/60 bg-white/40 dark:border-white/10 dark:bg-white/5'
                }`}
              >
                <Sun className="h-5 w-5 text-amber-500 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Liquid Light Glass
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Sun-readable outdoor mode
                  </p>
                </div>
              </button>
            </div>
          </div>

          <button type="submit" className="btn-gradient text-xs">
            <Save className="h-3.5 w-3.5" /> Save Profile Preferences
          </button>
        </form>

        {/* Local Offline Storage & PWA Diagnostics */}
        <div className="glass-card p-6 space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-5 w-5 text-emerald-500" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Local Offline Storage &amp; PWA Status
            </h2>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-100/75 p-3 dark:bg-white/5">
              <span className="text-slate-600 dark:text-slate-300">Campus Sync State</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {effectiveOnline ? 'Live Online' : 'Jammer Offline Mode'}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-100/75 p-3 dark:bg-white/5">
              <span className="text-slate-600 dark:text-slate-300">Cached Campus Feed Items</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {footprint.itemCount} items
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-100/75 p-3 dark:bg-white/5">
              <span className="text-slate-600 dark:text-slate-300">Pending Sync Outbox</span>
              <span className="font-bold text-amber-600 dark:text-amber-300">
                {outbox.length} queued
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-100/75 p-3 dark:bg-white/5">
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <Database className="h-3.5 w-3.5 text-cyan-500" /> IndexedDB + Local Footprint
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {footprint.approxKB} KB
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-100/75 p-3 dark:bg-white/5">
              <span className="text-slate-600 dark:text-slate-300">Last Verified Sync</span>
              <span className="font-medium text-slate-900 dark:text-white">
                {new Date(lastSyncedAt).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            {outbox.length > 0 && effectiveOnline && (
              <button type="button" onClick={syncOutboxNow} className="btn-gradient w-full text-xs">
                <RefreshCw className="h-3.5 w-3.5" /> Sync Pending Queue Now
              </button>
            )}

            <button
              type="button"
              onClick={resetDemoWorkspace}
              className="btn-glass w-full text-xs text-rose-600 dark:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Refresh Offline Cache
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
