import React from 'react';
import { Check, FileText, KeyRound, PackageCheck, SearchCheck, Send } from 'lucide-react';
import { ClaimRecord, ItemReport, RecoveryStage } from '../../types';

interface RecoveryTimelineProps {
  item: ItemReport;
  hasMatches: boolean;
  activeClaim?: ClaimRecord;
}

const STAGES: { key: RecoveryStage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'reported', label: 'Reported', icon: FileText },
  { key: 'matched', label: 'Matched', icon: SearchCheck },
  { key: 'claim_submitted', label: 'Claim Submitted', icon: Send },
  { key: 'otp_verified', label: 'OTP Verified', icon: KeyRound },
  { key: 'recovered', label: 'Recovered', icon: PackageCheck }
];

export const RecoveryTimeline: React.FC<RecoveryTimelineProps> = ({
  item,
  hasMatches,
  activeClaim
}) => {
  let completedIndex = 0; // Reported
  if (hasMatches || activeClaim) completedIndex = 1;
  if (activeClaim && activeClaim.status !== 'rejected') completedIndex = 2;
  if (activeClaim?.status === 'approved') completedIndex = 2;
  if (activeClaim?.status === 'recovered' || item.status === 'recovered') completedIndex = 4;

  return (
    <div className="glass-card p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Recovery Progress Timeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            SICET 5-stage verified handover &amp; recovery trail
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
            completedIndex === 4
              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
              : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
          }`}
        >
          {STAGES[completedIndex].label}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isDone = idx <= completedIndex;
          const isCurrent = idx === completedIndex;

          return (
            <div key={stage.key} className="relative flex sm:flex-col items-center gap-3 sm:gap-2">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all ${
                  isDone
                    ? 'border-emerald-400 bg-gradient-to-br from-cyan-400 to-emerald-500 text-slate-950 shadow-glow-emerald'
                    : 'border-slate-300 bg-slate-100 text-slate-400 dark:border-white/15 dark:bg-white/5 dark:text-slate-500'
                } ${isCurrent && completedIndex < 4 ? 'ring-4 ring-cyan-500/25' : ''}`}
              >
                {isDone && idx < completedIndex ? (
                  <Check className="h-4 w-4 stroke-[3]" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>

              <div className="sm:text-center">
                <p
                  className={`text-xs font-bold ${
                    isDone ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {stage.label}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {idx === 0 && 'Logged on SICET Find'}
                  {idx === 1 && (hasMatches ? 'Smart Match Ready' : 'Scanning Feed')}
                  {idx === 2 &&
                    (activeClaim
                      ? activeClaim.status === 'approved'
                        ? 'Approved • OTP Issued'
                        : 'Pending Verification'
                      : 'Awaiting Claim')}
                  {idx === 3 && (completedIndex >= 3 ? '4-Digit OTP Confirmed' : 'In-Person Check')}
                  {idx === 4 && (completedIndex === 4 ? 'Reunited at Campus' : 'Final Handover')}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
