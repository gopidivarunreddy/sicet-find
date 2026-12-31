import React from 'react';
import { LucideIcon, TrendingUp } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string | number;
  trend?: string;
  icon: LucideIcon;
  accent?: 'cyan' | 'emerald' | 'violet' | 'amber' | 'rose';
}

const ACCENT_MAP: Record<
  NonNullable<KpiCardProps['accent']>,
  { badge: string; stroke: string }
> = {
  cyan: {
    badge: 'from-cyan-400/25 to-blue-500/20 text-cyan-600 dark:text-cyan-300 border-cyan-500/30',
    stroke: '#22D3EE'
  },
  emerald: {
    badge:
      'from-emerald-400/25 to-teal-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
    stroke: '#10B981'
  },
  violet: {
    badge:
      'from-violet-400/25 to-indigo-500/20 text-violet-600 dark:text-violet-300 border-violet-500/30',
    stroke: '#8B5CF6'
  },
  amber: {
    badge:
      'from-amber-400/25 to-orange-500/20 text-amber-600 dark:text-amber-300 border-amber-500/30',
    stroke: '#F59E0B'
  },
  rose: {
    badge: 'from-rose-400/25 to-pink-500/20 text-rose-600 dark:text-rose-300 border-rose-500/30',
    stroke: '#F43F5E'
  }
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  trend,
  icon: Icon,
  accent = 'cyan'
}) => {
  const style = ACCENT_MAP[accent];

  return (
    <div className="glass-card p-4 sm:p-5 overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br ${style.badge}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        {trend ? (
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span className="line-clamp-1">{trend}</span>
          </div>
        ) : (
          <span />
        )}

        <svg viewBox="0 0 64 22" className="h-5 w-14 shrink-0 opacity-85" aria-hidden="true">
          <path
            d="M2 18 C 12 16, 16 7, 26 11 C 35 15, 42 4, 52 7 L 62 3"
            fill="none"
            stroke={style.stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};
