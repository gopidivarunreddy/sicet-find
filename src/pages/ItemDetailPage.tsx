import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  MapPin,
  PackageCheck,
  Send,
  ShieldAlert,
  ShieldCheck,
  Tag,
  UserCheck
} from 'lucide-react';
import { ErrorState } from '../components/glass/FeedbackStates';
import { ImageGalleryWithLightbox } from '../components/glass/ImageLightbox';
import { MatchComparisonCard } from '../components/glass/MatchComparisonCard';
import { RecoveryTimeline } from '../components/glass/RecoveryTimeline';
import { useApp } from '../context/AppContext';
import { findTopMatchesForItem } from '../utils/matchingEngine';
import { maskPhoneNumber, maskRollNumber, maskSensitiveText } from '../utils/privacyMask';

export const ItemDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    isLiveFirebaseMode,
    items,
    claims,
    users,
    currentUser,
    submitClaim,
    updateClaimStatus,
    verifyHandoverOtp
  } = useApp();

  const [claimModalOpen, setClaimModalOpen] = useState(() => searchParams.get('claim') === '1');

  useEffect(() => {
    if (searchParams.get('claim') === '1') {
      setClaimModalOpen(true);
    }
  }, [searchParams]);
  const [verificationAnswer, setVerificationAnswer] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});

  const item = useMemo(() => items.find((i) => i.id === id), [id, items]);

  const itemClaims = useMemo(
    () => (item ? claims.filter((c) => c.itemId === item.id) : []),
    [claims, item]
  );

  const activeClaim = useMemo(
    () =>
      itemClaims.find((c) => c.status === 'recovered') ||
      itemClaims.find((c) => c.status === 'approved') ||
      itemClaims.find((c) => c.status === 'pending'),
    [itemClaims]
  );

  const smartMatches = useMemo(
    () => (item ? findTopMatchesForItem(item, items, 25, 3) : []),
    [item, items]
  );

  if (!item) {
    return (
      <div className="mx-auto max-w-2xl">
        <ErrorState
          title="Campus Item Not Found"
          message="This Lost or Found report may have been removed or the link is invalid."
        />
        <div className="mt-4 text-center">
          <Link to="/browse" className="btn-gradient text-xs">
            Return to Campus Feed
          </Link>
        </div>
      </div>
    );
  }

  const userId = currentUser?.uid || '';
  const isReporter = currentUser && item.reporterId === userId;
  const isAdminOrFaculty = currentUser?.role === 'admin' || currentUser?.role === 'faculty';
  const isApprovedClaimant =
    currentUser &&
    itemClaims.some(
      (c) => c.claimantId === userId && (c.status === 'approved' || c.status === 'recovered')
    );

  const canRevealPrivacy = Boolean(isReporter || isAdminOrFaculty || isApprovedClaimant);
  const reporterProfile = users.find((u) => u.uid === item.reporterId);

  const myClaim = itemClaims.find((c) => c.claimantId === userId);
  const canSubmitClaim =
    item.status !== 'recovered' &&
    item.type === 'found' &&
    !isReporter &&
    (!myClaim || myClaim.status === 'rejected');

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationAnswer.trim()) return;
    setSubmittingClaim(true);
    try {
      await submitClaim({
        item,
        matchedCounterpartId: smartMatches[0]?.candidateItem.id,
        verificationAnswer,
        additionalNotes
      });
      setClaimModalOpen(false);
      setVerificationAnswer('');
      setAdditionalNotes('');
    } finally {
      setSubmittingClaim(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/browse" className="btn-glass py-1.5 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Campus Feed
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {item.syncState === 'pending_sync' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
              <Clock className="h-3.5 w-3.5" /> Queued Offline (Auto-Sync Ready)
            </span>
          )}
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
              item.status === 'recovered'
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : item.status === 'lost'
                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                : 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300'
            }`}
          >
            Status: {item.status}
          </span>
        </div>
      </div>

      {/* Main Split Detail Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Image Gallery + Lightbox */}
        <div className="lg:col-span-5">
          <ImageGalleryWithLightbox item={item} canRevealPrivacy={canRevealPrivacy} />
        </div>

        {/* Right Column: Full Item Info, Privacy Contact, Claim CTA */}
        <div className="lg:col-span-7 space-y-5">
          <div className="glass-card p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-700 dark:text-cyan-300">
                <Tag className="h-3.5 w-3.5" /> {item.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <MapPin className="h-3.5 w-3.5" /> {item.campusZone}
              </span>
              {item.moderationStatus === 'pending_review' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                  <ShieldAlert className="h-3.5 w-3.5" /> Pending Admin Moderation
                </span>
              )}
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{item.title}</h1>

            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {maskSensitiveText(item.description, canRevealPrivacy)}
            </p>

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
              <div className="rounded-xl border border-slate-200/70 bg-slate-100/70 p-3 dark:border-white/10 dark:bg-white/5">
                <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Exact Location Detail
                </p>
                <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                  {item.locationDetail || item.campusZone}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/70 bg-slate-100/70 p-3 dark:border-white/10 dark:bg-white/5">
                <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Reported Date &amp; Time
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <Calendar className="h-3.5 w-3.5 text-cyan-500" />
                  {new Date(item.dateOccurred).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short'
                  })}
                </p>
              </div>

              {item.extractedRollNumber && (
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3">
                  <p className="text-[11px] font-semibold uppercase text-cyan-700 dark:text-cyan-300">
                    ID Card Roll Number
                  </p>
                  <p className="mt-1 font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                    {maskRollNumber(item.extractedRollNumber, canRevealPrivacy)}
                  </p>
                </div>
              )}

              {/* Privacy-Protected Contact Card */}
              <div className="rounded-xl border border-slate-200/70 bg-slate-100/70 p-3 dark:border-white/10 dark:bg-white/5">
                <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  <Lock className="h-3 w-3 text-emerald-500" /> Privacy-Protected Contact
                </p>
                <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                  {item.anonymous && !isAdminOrFaculty
                    ? 'Anonymous Finder (Handover via OTP)'
                    : item.reporterName}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                  {item.anonymous && !isAdminOrFaculty
                    ? 'Contact protected • Claim & verify via 4-digit OTP'
                    : maskPhoneNumber(reporterProfile?.phone, canRevealPrivacy)}
                </p>
              </div>
            </div>

            {/* Ownership Verification Question & Claim Action */}
            {item.type === 'found' && item.verificationQuestion && (
              <div className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                  Finder&apos;s Ownership Verification Question
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  &ldquo;{item.verificationQuestion}&rdquo;
                </p>
              </div>
            )}

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {canSubmitClaim && (
                isLiveFirebaseMode && !currentUser ? (
                  <Link to="/auth" className="btn-gradient px-6 py-2.5 text-sm">
                    <ShieldCheck className="h-4 w-4" /> Sign In to Claim Item
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setClaimModalOpen((v) => !v)}
                    data-testid="claim-item-btn"
                    className="btn-gradient px-6 py-2.5 text-sm"
                  >
                    <ShieldCheck className="h-4 w-4" /> Claim Item
                  </button>
                )
              )}

              {item.type === 'lost' && item.status !== 'recovered' && (
                <Link to="/report/found" className="btn-gradient px-6 py-2.5 text-sm">
                  I Found This Item
                </Link>
              )}

              {myClaim && (
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-800 dark:text-cyan-200">
                  <UserCheck className="h-4 w-4" />
                  Your Claim Status: <span className="uppercase">{myClaim.status}</span>
                </div>
              )}
            </div>
          </div>

          {/* Owner Approved 4-Digit Handover OTP Display */}
          {myClaim && myClaim.status === 'approved' && (
            <div
              data-testid="owner-otp-card"
              className="glass-card border-emerald-500/45 bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src="/assets/illustrations/otp-recovery.svg"
                  alt="4-Digit OTP"
                  className="h-16 w-auto shrink-0"
                />
                <div>
                  <span className="rounded-full bg-emerald-500/25 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-200">
                    Claim Approved
                  </span>
                  <h3 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    Show This 4-Digit Handover OTP at Meetup
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Meet {item.reporterName} at {item.campusZone} and share this code only when you
                    receive your item.
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-400/50 bg-slate-950/85 px-6 py-3 text-center shadow-glow-emerald">
                <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                  Handover OTP
                </p>
                <p
                  data-testid="handover-otp-code"
                  className="font-mono text-3xl font-black tracking-[0.25em] text-white"
                >
                  {myClaim.handoverOtp}
                </p>
              </div>
            </div>
          )}

          {/* Claim Submission Drawer */}
          {claimModalOpen && (
            <form
              onSubmit={handleClaimSubmit}
              className="glass-card border-cyan-500/45 p-5 space-y-4"
            >
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Submit Ownership Verification Claim
              </h3>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                  Answer to Verification Question *
                </label>
                <textarea
                  rows={3}
                  required
                  value={verificationAnswer}
                  onChange={(e) => setVerificationAnswer(e.target.value)}
                  placeholder="Describe unique marks, stickers, serial digits, or ID details..."
                  className="glass-input resize-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                  Preferred SICET Meetup Spot &amp; Time (Optional)
                </label>
                <input
                  type="text"
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="e.g., Central Library Ground Lobby at 1:15 PM"
                  className="glass-input"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setClaimModalOpen(false)}
                  className="btn-glass text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingClaim}
                  className="btn-gradient text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submittingClaim ? 'Submitting...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Recovery Progress Timeline */}
      <RecoveryTimeline
        item={item}
        hasMatches={smartMatches.length > 0}
        activeClaim={activeClaim}
      />

      {/* Finder / Admin Claim Review & 4-Digit OTP Handover Panel */}
      {(isReporter || isAdminOrFaculty) && itemClaims.length > 0 && (
        <section className="glass-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Ownership Claims &amp; 4-Digit OTP Handover Verification
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Inspect verification answers, approve the true owner, and confirm their 4-digit OTP
                during handover.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {itemClaims.map((claim) => (
              <div
                key={claim.id}
                className="rounded-2xl border border-slate-200/80 bg-white/50 p-4 dark:border-white/15 dark:bg-white/5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {claim.claimantName}{' '}
                      <span className="font-mono text-xs text-cyan-600 dark:text-cyan-300">
                        ({claim.claimantRollNumber})
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Answer: &ldquo;{claim.verificationAnswer}&rdquo;
                    </p>
                  </div>
                  <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase text-cyan-700 dark:text-cyan-300">
                    {claim.status}
                  </span>
                </div>

                {claim.status === 'pending' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateClaimStatus(claim.id, 'approved')}
                      className="btn-gradient py-1.5 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve Claim &amp; Issue OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => updateClaimStatus(claim.id, 'rejected')}
                      className="btn-glass border-rose-500/35 py-1.5 text-xs text-rose-600 dark:text-rose-300"
                    >
                      Reject Claim
                    </button>
                  </div>
                )}

                {claim.status === 'approved' && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <KeyRound className="h-4 w-4 text-emerald-500" />
                    <input
                      type="text"
                      maxLength={4}
                      value={otpInputs[claim.id] || ''}
                      onChange={(e) =>
                        setOtpInputs((prev) => ({ ...prev, [claim.id]: e.target.value }))
                      }
                      placeholder="Enter owner's 4-digit OTP"
                      aria-label="Enter 4-digit Handover OTP"
                      className="glass-input max-w-[210px] py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => verifyHandoverOtp(claim.id, otpInputs[claim.id] || '')}
                      className="btn-gradient py-1.5 text-xs"
                    >
                      <PackageCheck className="h-3.5 w-3.5" /> Confirm Handover &amp; Mark Recovered
                    </button>
                  </div>
                )}

                {claim.status === 'recovered' && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> OTP Verified on{' '}
                    {claim.otpVerifiedAt
                      ? new Date(claim.otpVerifiedAt).toLocaleString('en-IN')
                      : 'campus'}
                    . Item Reunited!
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Weighted Smart Matching Engine Results */}
      {item.status !== 'recovered' && (
        <section className="space-y-4">
          <div className="glass-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/assets/illustrations/smart-match-radar.svg"
                alt="Smart Match Radar"
                className="h-14 w-auto shrink-0"
              />
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Weighted Smart Matching Engine
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Offline client-side scoring: Category (30%) • Keywords / Roll No (30%) • SICET
                  Zone (25%) • Date Proximity (15%)
                </p>
              </div>
            </div>
            <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-700 dark:text-cyan-300">
              {smartMatches.length} Match{smartMatches.length === 1 ? '' : 'es'} Found
            </span>
          </div>

          {smartMatches.length === 0 ? (
            <div className="glass-card p-6 text-center text-xs text-slate-600 dark:text-slate-300">
              No opposite-status reports scored ≥25% yet. Matches update automatically offline and
              online as new campus reports arrive.
            </div>
          ) : (
            <div className="space-y-4">
              {smartMatches.map((match) => (
                <MatchComparisonCard
                  key={match.candidateItem.id}
                  sourceItem={item}
                  match={match}
                  onQuickClaim={(candidate) => navigate(`/items/${candidate.id}?claim=1`)}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
