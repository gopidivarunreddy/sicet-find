import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, EyeOff, Flame, MapPin, ShieldAlert, Tag } from 'lucide-react';
import { CATEGORY_ILLUSTRATION_MAP } from '../../data/sicetConstants';
import { ItemReport } from '../../types';
import { maskRollNumber, maskSensitiveText } from '../../utils/privacyMask';

interface ItemCardProps {
  item: ItemReport;
  matchScore?: number;
}

const STATUS_STYLES: Record<ItemReport['status'], string> = {
  lost: 'bg-rose-500/20 text-rose-700 border-rose-500/35 dark:text-rose-300',
  found: 'bg-emerald-500/20 text-emerald-700 border-emerald-500/35 dark:text-emerald-300',
  claimed: 'bg-amber-500/20 text-amber-800 border-amber-500/40 dark:text-amber-300',
  recovered: 'bg-cyan-500/20 text-cyan-700 border-cyan-500/35 dark:text-cyan-300'
};

export const ItemCard: React.FC<ItemCardProps> = ({ item, matchScore }) => {
  const hasRealPhoto = Boolean(item.photoDataUrl);
  const imgSrc = item.photoDataUrl || CATEGORY_ILLUSTRATION_MAP[item.category];
  const isIdCardPrivacy = item.category === 'ID Cards' || Boolean(item.privacySensitive);

  const formattedDate = new Date(item.dateOccurred).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <Link
      to={`/items/${item.id}`}
      className="glass-card-hover group flex flex-col overflow-hidden"
    >
      {/* Visual Media Container */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-900/15 dark:bg-slate-950/60">
        <img
          src={imgSrc}
          alt={item.title}
          className={`h-full w-full transition-transform duration-300 group-hover:scale-105 ${
            hasRealPhoto ? 'object-cover' : 'object-contain p-5'
          } ${hasRealPhoto && isIdCardPrivacy ? 'blur-[6px] scale-105' : ''}`}
          loading="lazy"
        />

        {/* Privacy Frosted Shield on Real ID Card Photos */}
        {hasRealPhoto && isIdCardPrivacy && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/45 px-4 text-center backdrop-blur-[2px]">
            <EyeOff className="h-5 w-5 text-cyan-300" />
            <span className="mt-1 text-[11px] font-bold text-white">
              ID Privacy Blur Protected
            </span>
            {item.extractedRollNumber && (
              <span className="mt-0.5 rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                {maskRollNumber(item.extractedRollNumber, false)}
              </span>
            )}
          </div>
        )}

        {/* Top-Left Status Badge */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide backdrop-blur-md ${
              STATUS_STYLES[item.status]
            }`}
          >
            {item.status}
          </span>
          {item.urgent && (
            <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/40 bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-700 backdrop-blur-md dark:text-orange-300">
              <Flame className="h-3 w-3" /> Urgent
            </span>
          )}
        </div>

        {/* Top-Right Match / Sync Indicator */}
        <div className="absolute right-3 top-3 flex flex-col items-end gap-1">
          {typeof matchScore === 'number' && matchScore >= 40 && (
            <span className="rounded-full border border-cyan-400/50 bg-slate-950/75 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300 backdrop-blur-md">
              {matchScore}% Match
            </span>
          )}
          {item.syncState === 'pending_sync' && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-slate-950">
              <Clock className="h-2.5 w-2.5" /> Queued Offline
            </span>
          )}
        </div>

        {/* Moderation Queue Subtle Tag */}
        {item.moderationStatus === 'pending_review' && (
          <div className="absolute bottom-2.5 left-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/70 px-2 py-0.5 text-[10px] font-medium text-slate-200 backdrop-blur-md">
              <ShieldAlert className="h-3 w-3 text-amber-300" /> Live • Pending Admin Verify
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
            <Tag className="h-3 w-3 text-cyan-500" /> {item.category}
          </span>
          {item.extractedRollNumber && !hasRealPhoto && (
            <span className="font-mono text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
              {maskRollNumber(item.extractedRollNumber, false)}
            </span>
          )}
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-300">
          {item.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
          {maskSensitiveText(item.description, false)}
        </p>

        <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            <span className="truncate max-w-[140px]">{item.campusZone}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3 shrink-0" /> {formattedDate}
          </span>
        </div>
      </div>
    </Link>
  );
};
