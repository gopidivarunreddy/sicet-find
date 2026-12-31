import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, Sparkles } from 'lucide-react';
import { ItemReport, SmartMatchResult } from '../../types';

interface MatchComparisonCardProps {
  sourceItem: ItemReport;
  match: SmartMatchResult;
  onQuickClaim?: (candidate: ItemReport) => void;
}

export const MatchComparisonCard: React.FC<MatchComparisonCardProps> = ({
  sourceItem,
  match,
  onQuickClaim
}) => {
  const { candidateItem, score, breakdown, reasons } = match;
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  const ringColor =
    score >= 75 ? '#10B981' : score >= 50 ? '#22D3EE' : '#F59E0B';

  return (
    <div className="glass-card p-4 sm:p-5 border-cyan-500/30">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Glowing Circular Percentage Ring + Headline */}
        <div className="flex items-center gap-4">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="7"
                fill="none"
                className="text-slate-400 dark:text-slate-600"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                stroke={ringColor}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ filter: `drop-shadow(0 0 8px ${ringColor})` }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {score}%
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Match
              </span>
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
              <Sparkles className="h-3 w-3" /> {score}% Match • {candidateItem.campusZone}
            </div>
            <h4 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
              {candidateItem.title}
            </h4>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-emerald-500" />
              Compared against {sourceItem.type.toUpperCase()} report at {sourceItem.campusZone}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link to={`/items/${candidateItem.id}`} className="btn-glass py-2 text-xs">
            Inspect Item <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {onQuickClaim && candidateItem.type === 'found' && candidateItem.status !== 'recovered' && (
            <button
              type="button"
              onClick={() => onQuickClaim(candidateItem)}
              className="btn-gradient py-2 text-xs"
            >
              Claim Match
            </button>
          )}
        </div>
      </div>

      {/* Itemized Split Breakdown */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: 'Category (30%)', val: breakdown.category, max: 30 },
          { label: 'Keywords / ID (30%)', val: breakdown.keywords, max: 30 },
          { label: 'Campus Zone (25%)', val: breakdown.zone, max: 25 },
          { label: 'Date Proximity (15%)', val: breakdown.dateProximity, max: 15 }
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-200/70 bg-slate-100/70 p-2.5 dark:border-white/10 dark:bg-white/5"
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-slate-600 dark:text-slate-300">{metric.label}</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {metric.val}/{metric.max}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-300/60 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                style={{ width: `${Math.round((metric.val / metric.max) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Reasons */}
      <div className="mt-3 flex flex-wrap gap-2">
        {reasons.map((reason, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-800 dark:text-emerald-200"
          >
            <CheckCircle2 className="h-3 w-3 shrink-0" /> {reason}
          </span>
        ))}
      </div>
    </div>
  );
};
