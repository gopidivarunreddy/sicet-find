import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  WifiOff
} from 'lucide-react';
import { ItemCard } from '../components/glass/ItemCard';
import { CAMPUS_ZONES } from '../data/sicetConstants';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { isLiveFirebaseMode, items, globalSearch, setGlobalSearch, currentUser } = useApp();
  const navigate = useNavigate();

  const visibleItems = useMemo(
    () => items.filter((i) => i.moderationStatus !== 'removed'),
    [items]
  );

  const metrics = useMemo(() => {
    const total = visibleItems.length;
    const lost = visibleItems.filter((i) => i.status === 'lost').length;
    const found = visibleItems.filter((i) => i.status === 'found' || i.status === 'claimed').length;
    const recovered = visibleItems.filter((i) => i.status === 'recovered').length;
    return { total, lost, found, recovered };
  }, [visibleItems]);

  const recentItems = useMemo(() => visibleItems.slice(0, 8), [visibleItems]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/browse');
  };

  return (
    <div className="space-y-8">
      {/* Hero Section with Custom Architectural SICET Campus SVG Backdrop */}
      <section className="glass-card relative overflow-hidden p-6 sm:p-10">
        {/* Architectural SVG Backdrop */}
        <div className="pointer-events-none absolute inset-0 opacity-30 dark:opacity-45">
          <img
            src="/assets/illustrations/campus-hero.svg"
            alt="SICET Campus Illustration"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/55 to-transparent dark:from-[#060A16]/95 dark:via-[#060A16]/65 dark:to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/35 bg-cyan-500/15 px-3.5 py-1 text-xs font-semibold text-cyan-800 backdrop-blur-md dark:text-cyan-200">
            <img
              src="/assets/brand/sicet-find-navbar.svg"
              alt=""
              className="h-4 w-4 rounded"
            />
            <span>Sri Indu College of Engineering &amp; Technology • Campus Network</span>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Lost something?{' '}
            <span className="bg-gradient-to-r from-cyan-500 via-emerald-400 to-violet-500 bg-clip-text text-transparent">
              We&apos;ll help you find it.
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-700 dark:text-slate-300">
            SICET Find reunites students and faculty with misplaced College ID Cards, Lab Records,
            Scientific Calculators, and Electronics across Main Block, Central Library, Canteen, and
            Hostels — even inside signal jammer zones.
          </p>

          {/* Central Pill Search Bar */}
          <form onSubmit={handleHeroSearch} className="mx-auto mt-6 flex max-w-xl items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search item, SICET Roll No (e.g. 23E41A05A2), or Central Library..."
                className="w-full rounded-full border border-slate-300/80 bg-white/90 py-3 pl-11 pr-4 text-sm text-slate-900 shadow-lg placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/25 dark:border-white/20 dark:bg-slate-950/75 dark:text-white dark:placeholder:text-slate-400"
              />
            </div>
            <button type="submit" className="btn-gradient py-3 px-6 shrink-0">
              Search
            </button>
          </form>

          {/* Dual Action Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/report/lost"
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 px-6 py-3 text-sm font-bold text-rose-700 backdrop-blur-md transition hover:bg-rose-500/25 dark:text-rose-200"
            >
              <AlertCircle className="h-4 w-4" /> I Lost Something
            </Link>

            <Link to="/report/found" className="btn-gradient px-6 py-3 text-sm">
              <Sparkles className="h-4 w-4" /> I Found Something
            </Link>

            <Link
              to={currentUser ? '/dashboard' : '/auth'}
              className="btn-glass px-5 py-3 text-sm"
            >
              {currentUser ? 'My Student Hub' : isLiveFirebaseMode ? 'Sign In' : 'Sign In / Demo Mode'}
            </Link>
          </div>
        </div>
      </section>

      {/* 3-Metric Live Counter Strip (Total Items, Lost, Found) */}
      <section className="glass-card grid grid-cols-3 divide-x divide-slate-200/70 py-4 dark:divide-white/10">
        <div className="px-3 text-center">
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {metrics.total}
          </p>
          <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Items
          </p>
        </div>
        <div className="px-3 text-center">
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-300">
            {metrics.lost}
          </p>
          <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">
            Lost
          </p>
        </div>
        <div className="px-3 text-center">
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-300">
            {metrics.found}
          </p>
          <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
            Found
          </p>
        </div>
      </section>

      {/* SICET Campus Features Strip */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="glass-card p-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              4-Digit Handover OTP &amp; ID Blur
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Sensitive ID card digits blur automatically on public cards. Handovers unlock only via
              owner verification and a 4-digit OTP.
            </p>
          </div>
        </div>

        <div className="glass-card p-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            <WifiOff className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Jammer-Resilient Offline Sync
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Report items in zero-signal exam halls. Optimistic UI saves to the Pending Sync Outbox
              and auto-syncs the instant signal returns.
            </p>
          </div>
        </div>

        <div className="glass-card p-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Weighted Smart Matching ({metrics.recovered} Recovered)
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Matches Lost vs. Found reports offline by Category (30%), Keywords/Roll No (30%),
              Campus Zone (25%), and Date (15%).
            </p>
          </div>
        </div>
      </section>

      {/* Quick SICET Zone Filter Pills */}
      <section className="glass-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Explore SICET Campus Zones
            </h2>
          </div>
          <Link
            to="/browse"
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:underline dark:text-cyan-300"
          >
            <Compass className="h-3.5 w-3.5" /> Open Full Filters
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {CAMPUS_ZONES.map((zone) => (
            <button
              key={zone}
              type="button"
              onClick={() => navigate(`/browse?zone=${encodeURIComponent(zone)}`)}
              className="rounded-full border border-slate-300/70 bg-white/60 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-cyan-500/50 hover:text-cyan-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:text-cyan-300"
            >
              {zone}
            </button>
          ))}
        </div>
      </section>

      {/* Recent Items Grid (4 columns) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              Recent Campus Reports
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Latest Lost, Found &amp; Recovered items across Sri Indu College
            </p>
          </div>

          <Link to="/browse" className="btn-glass text-xs">
            View All ({visibleItems.length}) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentItems.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              No Campus Reports Yet
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Be the first to report a Lost or Found item on the live SICET network.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
