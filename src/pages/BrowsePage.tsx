import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { EmptyState } from '../components/glass/FeedbackStates';
import { ItemCard } from '../components/glass/ItemCard';
import { CAMPUS_ZONES, ITEM_CATEGORIES } from '../data/sicetConstants';
import { useApp } from '../context/AppContext';
import { CampusZone, ItemCategory, ItemStatus } from '../types';
import { getBestMatchScoreForItem } from '../utils/matchingEngine';

type SortOption = 'newest' | 'highest_match' | 'urgent';

export const BrowsePage: React.FC = () => {
  const { items, globalSearch, setGlobalSearch } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState<'all' | ItemStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ItemCategory>('all');
  const [zoneFilter, setZoneFilter] = useState<'all' | CampusZone>(() => {
    const z = searchParams.get('zone') as CampusZone | null;
    return z && CAMPUS_ZONES.includes(z) ? z : 'all';
  });
  const [sortOrder, setSortOrder] = useState<SortOption>('newest');

  useEffect(() => {
    const z = searchParams.get('zone') as CampusZone | null;
    if (z && CAMPUS_ZONES.includes(z)) {
      setZoneFilter(z);
    }
  }, [searchParams]);

  const filteredItems = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();

    const list = items
      .filter((item) => item.moderationStatus !== 'removed')
      .filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
        if (zoneFilter !== 'all' && item.campusZone !== zoneFilter) return false;

        if (q) {
          const haystack = [
            item.title,
            item.description,
            item.category,
            item.campusZone,
            item.locationDetail,
            item.extractedRollNumber,
            item.reporterRollNumber
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .map((item) => ({
        item,
        bestMatch: getBestMatchScoreForItem(item, items)
      }));

    list.sort((a, b) => {
      if (sortOrder === 'highest_match') return b.bestMatch - a.bestMatch;
      if (sortOrder === 'urgent') {
        const ua = a.item.urgent ? 1 : 0;
        const ub = b.item.urgent ? 1 : 0;
        if (ub !== ua) return ub - ua;
      }
      return new Date(b.item.createdAt).getTime() - new Date(a.item.createdAt).getTime();
    });

    return list;
  }, [categoryFilter, globalSearch, items, sortOrder, statusFilter, zoneFilter]);

  const resetAllFilters = () => {
    setGlobalSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setZoneFilter('all');
    setSortOrder('newest');
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      {/* Header & Instant Offline Search */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Browse SICET Campus Feed
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              100% client-side offline search across keyword, category, campus zone &amp; Roll
              Number.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/report/lost" className="btn-glass text-xs">
              Report Lost
            </Link>
            <Link to="/report/found" className="btn-gradient text-xs">
              Report Found
            </Link>
          </div>
        </div>

        {/* Search + Dropdown Filters */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search keyword, Casio, Lenovo, 23E41A05A2..."
              className="glass-input pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />
              <select
                aria-label="Filter by SICET Campus Zone"
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value as 'all' | CampusZone)}
                className="glass-input pl-9"
              >
                <option value="all" className="bg-slate-900 text-white">
                  All 9 SICET Zones
                </option>
                {CAMPUS_ZONES.map((z) => (
                  <option key={z} value={z} className="bg-slate-900 text-white">
                    {z}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-500" />
              <select
                aria-label="Filter by Category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | ItemCategory)}
                className="glass-input pl-9"
              >
                <option value="all" className="bg-slate-900 text-white">
                  All Categories
                </option>
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-500" />
              <select
                aria-label="Sort Order"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOption)}
                className="glass-input pl-9"
              >
                <option value="newest" className="bg-slate-900 text-white">
                  Newest First
                </option>
                <option value="highest_match" className="bg-slate-900 text-white">
                  Highest Match
                </option>
                <option value="urgent" className="bg-slate-900 text-white">
                  Urgent First
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Status Chips + Category Quick Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'lost', 'found', 'recovered'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase transition ${
                  statusFilter === status
                    ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white shadow'
                    : 'border border-slate-300/70 bg-white/50 text-slate-700 hover:border-cyan-500/45 dark:border-white/15 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span>
              Showing <strong>{filteredItems.length}</strong> result
              {filteredItems.length === 1 ? '' : 's'}
            </span>
            {(globalSearch ||
              statusFilter !== 'all' ||
              categoryFilter !== 'all' ||
              zoneFilter !== 'all') && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 font-semibold text-cyan-600 hover:underline dark:text-cyan-300"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredItems.length === 0 ? (
        <EmptyState
          title="No Matching Campus Reports"
          description="Try clearing your zone/category filter or searching a different keyword or Roll Number."
          action={
            <button type="button" onClick={resetAllFilters} className="btn-gradient text-xs">
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map(({ item, bestMatch }) => (
            <ItemCard key={item.id} item={item} matchScore={bestMatch} />
          ))}
        </div>
      )}
    </div>
  );
};
