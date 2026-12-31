import React, { useState } from 'react';
import { BellRing, ArrowRight, X } from 'lucide-react';

interface ActionAlertBannerProps {
  pendingCount: number;
  onAction: () => void;
  ctaLabel?: string;
}

export const ActionAlertBanner: React.FC<ActionAlertBannerProps> = ({
  pendingCount,
  onAction,
  ctaLabel = 'Review Now'
}) => {
  const [dismissed, setDismissed] = useState(false);

  if (pendingCount <= 0 || dismissed) return null;

  return (
    <div className="glass-card flex flex-col gap-3 border-cyan-500/40 bg-gradient-to-r from-cyan-500/15 via-emerald-500/10 to-violet-500/15 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
          <BellRing className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {pendingCount} New Claims
            </h3>
            <span className="rounded-full bg-cyan-500/25 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-800 dark:text-cyan-200">
              Action Required
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
            Review ownership claims to reunite items with their true owner.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="btn-glass py-2 px-3.5 text-xs"
        >
          <X className="h-3.5 w-3.5" /> Dismiss
        </button>
        <button type="button" onClick={onAction} className="btn-gradient py-2 px-4 text-xs">
          {ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
