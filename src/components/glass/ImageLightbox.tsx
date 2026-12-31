import React, { useState } from 'react';
import { Eye, EyeOff, Maximize2, X } from 'lucide-react';
import { CATEGORY_ILLUSTRATION_MAP } from '../../data/sicetConstants';
import { ItemReport } from '../../types';

interface ImageGalleryProps {
  item: ItemReport;
  canRevealPrivacy: boolean;
}

export const ImageGalleryWithLightbox: React.FC<ImageGalleryProps> = ({
  item,
  canRevealPrivacy
}) => {
  const hasRealPhoto = Boolean(item.photoDataUrl);
  const imgSrc = item.photoDataUrl || CATEGORY_ILLUSTRATION_MAP[item.category];
  const isSensitive = item.category === 'ID Cards' || Boolean(item.privacySensitive);

  const [privacyBlurred, setPrivacyBlurred] = useState(isSensitive);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const toggleBlur = () => {
    if (!canRevealPrivacy && privacyBlurred) return;
    setPrivacyBlurred((b) => !b);
  };

  return (
    <>
      <div className="glass-card overflow-hidden p-3">
        <div className="relative h-64 sm:h-80 w-full overflow-hidden rounded-xl bg-slate-900/20 dark:bg-slate-950/70">
          <img
            src={imgSrc}
            alt={item.title}
            className={`h-full w-full transition-all duration-300 ${
              hasRealPhoto ? 'object-cover' : 'object-contain p-8'
            } ${hasRealPhoto && privacyBlurred ? 'blur-md scale-105' : ''}`}
          />

          {hasRealPhoto && privacyBlurred && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/50 px-6 text-center backdrop-blur-[2px]">
              <EyeOff className="h-7 w-7 text-cyan-300" />
              <p className="mt-2 text-sm font-bold text-white">
                Sensitive ID Details Privacy-Blurred
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-300">
                {canRevealPrivacy
                  ? 'You are authorized (reporter/admin/approved claimant) to toggle privacy blur.'
                  : 'Full image unlocks after ownership verification or admin approval.'}
              </p>
            </div>
          )}

          {/* Controls overlay */}
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            {hasRealPhoto && isSensitive && (
              <button
                type="button"
                onClick={toggleBlur}
                disabled={!canRevealPrivacy && privacyBlurred}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-slate-900 disabled:opacity-60"
                title={
                  canRevealPrivacy
                    ? 'Toggle sensitive ID privacy blur'
                    : 'Only reporter, verified claimant, or admin can unblur'
                }
              >
                {privacyBlurred ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {privacyBlurred
                  ? canRevealPrivacy
                    ? 'Reveal Photo'
                    : 'Blur Locked'
                  : 'Enable Privacy Blur'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open Lightbox Preview"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-slate-900"
            >
              <Maximize2 className="h-3.5 w-3.5" /> Preview
            </button>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            {hasRealPhoto
              ? 'User-uploaded photograph (Canvas compressed for 1-bar campus speed)'
              : 'Category vector fallback (No photo uploaded)'}
          </span>
          {isSensitive && (
            <span className="font-semibold text-cyan-600 dark:text-cyan-300">
              ID Privacy Guard Active
            </span>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
        >
          <div className="glass-card relative max-w-3xl w-full p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.campusZone} • {item.category}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {hasRealPhoto && isSensitive && canRevealPrivacy && (
                  <button type="button" onClick={toggleBlur} className="btn-glass py-1.5 text-xs">
                    {privacyBlurred ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {privacyBlurred ? 'Unblur' : 'Blur'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close Lightbox"
                  className="rounded-full bg-white/10 p-2 text-slate-700 hover:bg-white/20 dark:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex max-h-[70vh] items-center justify-center overflow-hidden rounded-xl bg-slate-950/80">
              <img
                src={imgSrc}
                alt={item.title}
                className={`max-h-[68vh] w-auto object-contain transition ${
                  hasRealPhoto && privacyBlurred ? 'blur-lg' : ''
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
