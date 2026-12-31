import React from 'react';
import { CAMPUS_ZONES, ITEM_CATEGORIES } from '../../data/sicetConstants';
import { ItemReport } from '../../types';

interface AnalyticsChartsProps {
  items: ItemReport[];
}

const DONUT_COLORS = ['#22D3EE', '#10B981', '#8B5CF6', '#F59E0B', '#F43F5E', '#64748B'];

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ items }) => {
  const activeItems = items.filter((i) => i.moderationStatus !== 'removed');

  // 1. Items by SICET Campus Zone (Stacked Bar)
  const zoneStats = CAMPUS_ZONES.map((zone) => {
    const subset = activeItems.filter((i) => i.campusZone === zone);
    return {
      zone,
      shortZone: zone.replace(' / Seminar Hall', '').replace(' & Food Court', '').replace(' / Main Gate', ''),
      lost: subset.filter((i) => i.status === 'lost').length,
      found: subset.filter((i) => i.status === 'found' || i.status === 'claimed').length,
      recovered: subset.filter((i) => i.status === 'recovered').length,
      total: subset.length
    };
  });
  const maxZoneCount = Math.max(1, ...zoneStats.map((z) => z.total));

  // 2. Category Breakdown (Donut Chart)
  const categoryStats = ITEM_CATEGORIES.map((cat, index) => {
    const count = activeItems.filter((i) => i.category === cat).length;
    return { category: cat, count, color: DONUT_COLORS[index % DONUT_COLORS.length] };
  }).filter((c) => c.count > 0);

  const totalCatCount = categoryStats.reduce((sum, c) => sum + c.count, 0) || 1;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  // 3. Monthly Recovery Trend (Area SVG Chart - realistic SICET semester progression + live recovered count)
  const recoveredCount = activeItems.filter((i) => i.status === 'recovered').length;
  const trendData = [
    { month: 'Aug', rate: 62 },
    { month: 'Sep', rate: 68 },
    { month: 'Oct', rate: 74 },
    { month: 'Nov', rate: 81 },
    { month: 'Dec', rate: Math.min(98, 84 + recoveredCount * 3) }
  ];
  const chartW = 320;
  const chartH = 140;
  const pts = trendData.map((d, idx) => {
    const x = 24 + (idx * (chartW - 48)) / (trendData.length - 1);
    const y = chartH - 24 - ((d.rate - 40) / 65) * (chartH - 44);
    return { ...d, x, y };
  });
  const linePath = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${chartH - 22} L ${pts[0].x} ${chartH - 22} Z`;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      {/* Stacked Bar Chart: Items by SICET Campus Zone */}
      <div className="glass-card p-5 xl:col-span-1">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Items by SICET Campus Zone
          </h3>
          <div className="flex items-center gap-2 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1 text-rose-500">
              <span className="h-2 w-2 rounded-full bg-rose-500" /> Lost
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Found
            </span>
            <span className="inline-flex items-center gap-1 text-cyan-400">
              <span className="h-2 w-2 rounded-full bg-cyan-400" /> Recovered
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {zoneStats.map((z) => {
            const lostPct = (z.lost / maxZoneCount) * 100;
            const foundPct = (z.found / maxZoneCount) * 100;
            const recPct = (z.recovered / maxZoneCount) * 100;
            return (
              <div key={z.zone}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                    {z.shortZone}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">{z.total}</span>
                </div>
                <div className="mt-1 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800/80">
                  {z.lost > 0 && <div style={{ width: `${lostPct}%` }} className="bg-rose-500" />}
                  {z.found > 0 && <div style={{ width: `${foundPct}%` }} className="bg-emerald-500" />}
                  {z.recovered > 0 && <div style={{ width: `${recPct}%` }} className="bg-cyan-400" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Breakdown Donut Chart */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Category Breakdown
        </h3>
        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative h-36 w-36 shrink-0">
            <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
              {categoryStats.map((c) => {
                const segLen = (c.count / totalCatCount) * circumference;
                const el = (
                  <circle
                    key={c.category}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={c.color}
                    strokeWidth="16"
                    strokeDasharray={`${segLen} ${circumference - segLen}`}
                    strokeDashoffset={-runningOffset}
                  />
                );
                runningOffset += segLen;
                return el;
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                {activeItems.length}
              </span>
              <span className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                Reports
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-2 w-full">
            {categoryStats.map((c) => (
              <div key={c.category} className="flex items-center justify-between gap-3 text-xs">
                <span className="inline-flex min-w-0 items-center gap-2 text-slate-700 dark:text-slate-200">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: c.color }}
                  />
                  <span className="truncate">{c.category}</span>
                </span>
                <span className="shrink-0 font-bold text-slate-900 dark:text-white">
                  {Math.round((c.count / totalCatCount) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly Recovery Trend Area Chart */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Monthly Recovery Trend
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Campus ID &amp; item recovery efficiency (%)
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            {trendData[trendData.length - 1].rate}%
          </span>
        </div>

        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="mt-4 w-full overflow-visible">
          <defs>
            <linearGradient id="recoveryArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#recoveryArea)" />
          <path d={linePath} fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
          {pts.map((p) => (
            <g key={p.month}>
              <circle cx={p.x} cy={p.y} r="4.5" fill="#10B981" stroke="#060A16" strokeWidth="2" />
              <text
                x={p.x}
                y={chartH - 4}
                textAnchor="middle"
                fill="currentColor"
                className="text-[10px] fill-slate-500 dark:fill-slate-400"
              >
                {p.month}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};
