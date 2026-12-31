import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FilePlus2,
  KeyRound,
  PackageCheck,
  RefreshCw,
  SearchCheck,
  Sparkles,
  WifiOff
} from 'lucide-react';
import { ActionAlertBanner } from '../components/glass/ActionAlertBanner';
import { EmptyState } from '../components/glass/FeedbackStates';
import { ItemCard } from '../components/glass/ItemCard';
import { KpiCard } from '../components/glass/KpiCard';
import { useApp } from '../context/AppContext';
import { getBestMatchScoreForItem } from '../utils/matchingEngine';

type HubTab = 'lost' | 'found' | 'claims' | 'notifications';

export const DashboardPage: React.FC = () => {
  const {
    isLiveFirebaseMode,
    currentUser,
    items,
    claims,
    notifications,
    outbox,
    effectiveOnline,
    isSyncingOutbox,
    syncOutboxNow,
    updateClaimStatus,
    verifyHandoverOtp,
    markNotificationRead
  } = useApp();

  const [activeTab, setActiveTab] = useState<HubTab>('lost');
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});

  const userId = currentUser?.uid || '';

  const myLost = useMemo(
    () =>
      items.filter(
        (i) => i.type === 'lost' && i.reporterId === userId && i.moderationStatus !== 'removed'
      ),
    [items, userId]
  );

  const myFound = useMemo(
    () =>
      items.filter(
        (i) => i.type === 'found' && i.reporterId === userId && i.moderationStatus !== 'removed'
      ),
    [items, userId]
  );

  const myClaims = useMemo(
    () => claims.filter((c) => c.claimantId === userId || c.finderId === userId),
    [claims, userId]
  );

  const incomingPendingClaims = useMemo(
    () => claims.filter((c) => c.finderId === userId && c.status === 'pending'),
    [claims, userId]
  );

  const potentialMatchesCount = useMemo(() => {
    const mine = [...myLost, ...myFound].filter((i) => i.status !== 'recovered');
    return mine.filter((item) => getBestMatchScoreForItem(item, items) >= 50).length;
  }, [items, myFound, myLost]);

  const myNotifications = useMemo(
    () =>
      notifications.filter(
        (n) => n.userId === userId || n.userId === 'all' || !currentUser
      ),
    [currentUser, notifications, userId]
  );

  if (isLiveFirebaseMode && !currentUser) {
    return (
      <div className="glass-card mx-auto max-w-xl p-8 text-center space-y-4">
        <Sparkles className="mx-auto h-10 w-10 text-cyan-500" />
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Sign in to Open Your SICET Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          Sign in or register your SICET account to track your Lost/Found reports, Smart Matches,
          and 4-digit Handover OTPs.
        </p>
        <Link to="/auth" className="btn-gradient text-xs">
          Sign In / Create Account
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="glass-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
            SICET Student &amp; Faculty Hub
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            Welcome back, {currentUser?.name || 'SICET Member'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {currentUser
              ? `${currentUser.rollNumber} • ${currentUser.department} • ${
                  currentUser.yearOrDesignation || currentUser.role.toUpperCase()
                }`
              : 'Sign in or switch demo profile to personalize your campus hub.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/report/lost"
            className="btn-glass border-rose-500/35 text-xs text-rose-700 dark:text-rose-200"
          >
            <AlertCircle className="h-3.5 w-3.5" /> Report Lost
          </Link>
          <Link to="/report/found" className="btn-gradient text-xs">
            <FilePlus2 className="h-3.5 w-3.5" /> Report Found
          </Link>
        </div>
      </div>

      {/* Action Alert Banner when incoming claims need review */}
      <ActionAlertBanner
        pendingCount={incomingPendingClaims.length}
        onAction={() => setActiveTab('claims')}
        ctaLabel="Review Now"
      />

      {/* 4 KPI Glass Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="My Lost Reports"
          value={myLost.length}
          trend="Instant smart matching active"
          icon={AlertCircle}
          accent="rose"
        />
        <KpiCard
          label="My Found Reports"
          value={myFound.length}
          trend="Live on campus feed"
          icon={Sparkles}
          accent="emerald"
        />
        <KpiCard
          label="Potential Matches"
          value={potentialMatchesCount}
          trend="Weighted 4-signal scoring"
          icon={SearchCheck}
          accent="cyan"
        />
        <KpiCard
          label="Active Claims"
          value={myClaims.filter((c) => c.status !== 'rejected').length}
          trend="4-Digit OTP Handover Ready"
          icon={ClipboardCheck}
          accent="violet"
        />
      </div>

      {/* Pending Sync Outbox Card (Visible when Offline OR queued actions exist) */}
      {(!effectiveOnline || outbox.length > 0) && (
        <div
          data-testid="pending-outbox-card"
          className="glass-card border-amber-500/40 bg-amber-500/10 p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-300">
                <WifiOff className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Pending Sync Outbox ({outbox.length})
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {effectiveOnline
                    ? 'Signal is back! Sync your queued offline reports and claims now.'
                    : 'Inside campus jammer / offline mode — actions display immediately and auto-sync when signal returns.'}
                </p>
              </div>
            </div>

            {effectiveOnline && outbox.length > 0 && (
              <button
                type="button"
                onClick={syncOutboxNow}
                disabled={isSyncingOutbox}
                className="btn-gradient text-xs shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncingOutbox ? 'animate-spin' : ''}`} />
                Sync Outbox Now
              </button>
            )}
          </div>

          {outbox.length > 0 && (
            <div className="mt-4 space-y-2">
              {outbox.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between rounded-xl border border-amber-500/25 bg-white/60 px-3 py-2 text-xs dark:bg-slate-950/60"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {act.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                    <Clock className="h-3 w-3" /> Queued
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quick Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'lost', label: `My Lost Reports (${myLost.length})` },
          { id: 'found', label: `My Found Reports (${myFound.length})` },
          { id: 'claims', label: `My Claims & OTP Tracking (${myClaims.length})` },
          { id: 'notifications', label: `Notifications (${myNotifications.length})` }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as HubTab)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white shadow'
                : 'glass-card text-slate-700 hover:border-cyan-500/40 dark:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'lost' && (
        myLost.length === 0 ? (
          <EmptyState
            title="No Lost Reports Yet"
            description="Misplaced an ID card, lab record, or calculator on campus? Report it in 30 seconds for smart matching."
            action={
              <Link to="/report/lost" className="btn-gradient text-xs">
                Report Lost Item
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myLost.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                matchScore={getBestMatchScoreForItem(item, items)}
              />
            ))}
          </div>
        )
      )}

      {activeTab === 'found' && (
        myFound.length === 0 ? (
          <EmptyState
            title="No Found Reports Submitted"
            description="Found an item around SICET? Help a fellow student recover it safely using our 4-digit OTP handover."
            action={
              <Link to="/report/found" className="btn-gradient text-xs">
                Report Found Item
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myFound.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                matchScore={getBestMatchScoreForItem(item, items)}
              />
            ))}
          </div>
        )
      )}

      {activeTab === 'claims' && (
        <div className="space-y-4">
          {myClaims.length === 0 ? (
            <EmptyState
              title="No Claims or Handovers Active"
              description="Browse Found reports or inspect Smart Matches on your Lost items to initiate a verified claim."
              action={
                <Link to="/browse" className="btn-gradient text-xs">
                  Browse Campus Feed
                </Link>
              }
            />
          ) : (
            myClaims.map((claim) => {
              const isFinder = claim.finderId === userId;
              const isClaimant = claim.claimantId === userId;

              return (
                <div key={claim.id} className="glass-card p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            claim.status === 'recovered'
                              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : claim.status === 'approved'
                              ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300'
                              : claim.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                              : 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {claim.status}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {claim.campusZone}
                        </span>
                      </div>

                      <Link
                        to={`/items/${claim.itemId}`}
                        className="mt-1 block text-base font-bold text-slate-900 hover:text-cyan-500 dark:text-white"
                      >
                        {claim.itemTitle}
                      </Link>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        Claimant: <strong>{claim.claimantName}</strong> ({claim.claimantRollNumber}) • Finder:{' '}
                        <strong>{claim.finderName}</strong>
                      </p>
                    </div>

                    {/* Show 4-Digit Handover OTP to Owner when approved */}
                    {isClaimant && claim.status === 'approved' && (
                      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-center">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                          Your 4-Digit Handover OTP
                        </p>
                        <p className="mt-0.5 font-mono text-2xl font-extrabold tracking-widest text-slate-900 dark:text-white">
                          {claim.handoverOtp}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200/70 bg-slate-100/70 p-3 text-xs dark:border-white/10 dark:bg-white/5">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      Verification Answer:{' '}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {claim.verificationAnswer}
                    </span>
                  </div>

                  {/* Finder Actions: Approve/Reject OR Verify 4-digit OTP */}
                  {isFinder && claim.status === 'pending' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateClaimStatus(claim.id, 'approved')}
                        className="btn-gradient py-2 text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve Claim &amp; Generate OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => updateClaimStatus(claim.id, 'rejected')}
                        className="btn-glass border-rose-500/35 py-2 text-xs text-rose-600 dark:text-rose-300"
                      >
                        Decline Claim
                      </button>
                    </div>
                  )}

                  {isFinder && claim.status === 'approved' && (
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
                        className="glass-input max-w-[200px] py-1.5 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => verifyHandoverOtp(claim.id, otpInputs[claim.id] || '')}
                        className="btn-gradient py-1.5 text-xs"
                      >
                        <PackageCheck className="h-3.5 w-3.5" /> Confirm Handover &amp; Recover
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="space-y-2.5">
          {myNotifications.length === 0 ? (
            <EmptyState
              title="All Caught Up"
              description="Match alerts, claim updates, and offline sync confirmations appear here."
            />
          ) : (
            myNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`glass-card flex items-start justify-between gap-3 p-4 cursor-pointer ${
                  !n.read ? 'border-cyan-500/40' : 'opacity-80'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Bell className="mt-0.5 h-4 w-4 text-cyan-500 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {n.message}
                    </p>
                  </div>
                </div>
                {n.relatedItemId && (
                  <Link to={`/items/${n.relatedItemId}`} className="btn-glass py-1 px-3 text-[11px]">
                    Open
                  </Link>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
