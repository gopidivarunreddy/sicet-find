import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  FileSearch,
  Flame,
  History,
  KeyRound,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  Undo2,
  Users
} from 'lucide-react';
import { AnalyticsCharts } from '../components/glass/AnalyticsCharts';
import { ConfirmDialog } from '../components/glass/FeedbackStates';
import { KpiCard } from '../components/glass/KpiCard';
import { CAMPUS_ZONES } from '../data/sicetConstants';
import { useApp } from '../context/AppContext';
import { CampusZone, ItemReport, UserRole } from '../types';
import { findTopMatchesForItem } from '../utils/matchingEngine';

type AdminTab = 'lost' | 'found' | 'claims' | 'users' | 'audit';

export const AdminPage: React.FC = () => {
  const {
    isLiveFirebaseMode,
    currentUser,
    switchDemoRole,
    users,
    items,
    claims,
    adminLogs,
    moderateItem,
    updateClaimStatus,
    verifyHandoverOtp,
    updateUserRole
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('found');
  const [editingItem, setEditingItem] = useState<ItemReport | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editZone, setEditZone] = useState<CampusZone>('Main Block');
  const [editDesc, setEditDesc] = useState('');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});

  const metrics = useMemo(() => {
    const active = items.filter((i) => i.moderationStatus !== 'removed');
    const activeLost = active.filter((i) => i.status === 'lost').length;
    const activeFound = active.filter((i) => i.status === 'found' || i.status === 'claimed').length;
    const recovered = active.filter((i) => i.status === 'recovered').length;
    const rate = active.length > 0 ? Math.round((recovered / active.length) * 100) : 0;
    return { totalUsers: users.length, activeLost, activeFound, recoveryRate: `${rate}%` };
  }, [items, users.length]);

  const lostReports = useMemo(() => items.filter((i) => i.type === 'lost'), [items]);
  const foundReports = useMemo(() => items.filter((i) => i.type === 'found'), [items]);

  if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'faculty')) {
    return (
      <div className="glass-card mx-auto max-w-xl p-8 text-center space-y-4">
        <ShieldAlert className="mx-auto h-12 w-12 text-violet-500" />
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Admin &amp; Moderation Access Required
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          You are currently viewing as <strong>{currentUser?.role || 'Guest'}</strong>.{' '}
          {isLiveFirebaseMode
            ? 'Sign in with an Admin or Faculty SICET account to inspect moderation queues, analytics, and audit logs.'
            : 'Switch to SICET Admin Demo Mode to inspect analytics, moderation queues, user role controls, and the audit trail.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {isLiveFirebaseMode ? (
            <Link to="/auth" className="btn-gradient text-xs">
              Sign In as Admin / Faculty
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => switchDemoRole('admin')}
              className="btn-gradient text-xs"
            >
              Switch to Admin Demo (SICET Desk)
            </button>
          )}
          <Link to="/dashboard" className="btn-glass text-xs">
            Back to Student Hub
          </Link>
        </div>
      </div>
    );
  }

  const openEditModal = (item: ItemReport) => {
    setEditingItem(item);
    setEditTitle(item.title);
    setEditZone(item.campusZone);
    setEditDesc(item.description);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    await moderateItem(editingItem.id, 'approve', {
      title: editTitle,
      campusZone: editZone,
      description: editDesc
    });
    setEditingItem(null);
  };

  const renderModerationTable = (rows: ItemReport[], kind: 'lost' | 'found') => (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200/70 bg-slate-100/70 text-[11px] uppercase tracking-wider text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Zone &amp; Reporter</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Moderation</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
            {rows.map((item) => (
              <tr key={item.id} className="hover:bg-slate-900/5 dark:hover:bg-white/5">
                <td className="px-4 py-3">
                  <Link
                    to={`/items/${item.id}`}
                    className="font-bold text-slate-900 hover:text-cyan-500 dark:text-white"
                  >
                    {item.title}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                    <span>{item.category}</span>
                    {item.urgent && (
                      <span className="inline-flex items-center gap-0.5 font-bold text-orange-500">
                        <Flame className="h-3 w-3" /> Urgent
                      </span>
                    )}
                    {item.featured && (
                      <span className="inline-flex items-center gap-0.5 font-bold text-cyan-500">
                        <Star className="h-3 w-3" /> Featured
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  <p className="font-semibold">{item.campusZone}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.reporterName} {item.reporterRollNumber ? `(${item.reporterRollNumber})` : ''}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-cyan-700 dark:text-cyan-300">
                    {item.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      item.moderationStatus === 'approved'
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : item.moderationStatus === 'flagged'
                        ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                        : item.moderationStatus === 'removed'
                        ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                        : 'bg-violet-500/20 text-violet-700 dark:text-violet-300'
                    }`}
                  >
                    {item.moderationStatus.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => moderateItem(item.id, 'approve')}
                      title="Verify / Approve"
                      className="rounded-lg bg-emerald-500/20 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-500/30 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="inline h-3.5 w-3.5 mr-0.5" /> Verify
                    </button>

                    {kind === 'lost' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="rounded-lg bg-cyan-500/20 px-2 py-1 text-[11px] font-semibold text-cyan-700 hover:bg-cyan-500/30 dark:text-cyan-300"
                        >
                          <Edit3 className="inline h-3.5 w-3.5 mr-0.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => moderateItem(item.id, 'flag')}
                          className="rounded-lg bg-amber-500/20 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/30 dark:text-amber-300"
                        >
                          <AlertTriangle className="inline h-3.5 w-3.5 mr-0.5" /> Flag
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => moderateItem(item.id, 'feature')}
                        className="rounded-lg bg-violet-500/20 px-2 py-1 text-[11px] font-semibold text-violet-700 hover:bg-violet-500/30 dark:text-violet-300"
                      >
                        <Star className="inline h-3.5 w-3.5 mr-0.5" />{' '}
                        {item.featured ? 'Unfeature' : 'Feature'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => moderateItem(item.id, 'toggle_urgent')}
                      className="rounded-lg bg-orange-500/20 px-2 py-1 text-[11px] font-semibold text-orange-700 hover:bg-orange-500/30 dark:text-orange-300"
                    >
                      <Flame className="inline h-3.5 w-3.5 mr-0.5" />{' '}
                      {item.urgent ? 'Unmark Urgent' : 'Urgent'}
                    </button>

                    {item.moderationStatus === 'removed' ? (
                      <button
                        type="button"
                        onClick={() => moderateItem(item.id, 'restore')}
                        className="rounded-lg bg-slate-500/20 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Undo2 className="inline h-3.5 w-3.5 mr-0.5" /> Restore
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(item.id)}
                        className="rounded-lg bg-rose-500/20 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-500/30 dark:text-rose-300"
                      >
                        <Trash2 className="inline h-3.5 w-3.5 mr-0.5" /> Remove
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase text-violet-700 dark:text-violet-300">
            <ShieldCheck className="h-3.5 w-3.5" /> SICET Governance &amp; Analytics
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            Admin Overview &amp; Moderation Dashboard
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Real-time campus moderation, claim verification, OTP recovery tracking, and immutable
            audit logs.
          </p>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-300">
          Signed in: <strong className="text-slate-900 dark:text-white">{currentUser.name}</strong>{' '}
          ({currentUser.role.toUpperCase()})
        </div>
      </div>

      {/* 4 KPI Glass Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Users"
          value={metrics.totalUsers}
          trend="Students, Faculty & Desk"
          icon={Users}
          accent="violet"
        />
        <KpiCard
          label="Active Lost"
          value={metrics.activeLost}
          trend="Weighted match scanning"
          icon={AlertTriangle}
          accent="rose"
        />
        <KpiCard
          label="Active Found"
          value={metrics.activeFound}
          trend="Instant feed + review queue"
          icon={FileSearch}
          accent="emerald"
        />
        <KpiCard
          label="Recovery Rate"
          value={metrics.recoveryRate}
          trend="Verified by 4-Digit OTP"
          icon={PackageCheck}
          accent="cyan"
        />
      </div>

      {/* Custom SVG Analytics Charts */}
      <AnalyticsCharts items={items} />

      {/* Moderation & Management Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'found', label: `Found Moderation (${foundReports.length})` },
          { id: 'lost', label: `Lost Moderation (${lostReports.length})` },
          { id: 'claims', label: `Claim Verification & OTP (${claims.length})` },
          { id: 'users', label: `Users & Roles (${users.length})` },
          { id: 'audit', label: `Audit Trail (${adminLogs.length})` }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as AdminTab)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white shadow'
                : 'glass-card text-slate-700 hover:border-cyan-500/40 dark:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'found' && renderModerationTable(foundReports, 'found')}
      {tab === 'lost' && renderModerationTable(lostReports, 'lost')}

      {tab === 'claims' && (
        <div className="space-y-3">
          {claims.map((claim) => {
            const targetItem = items.find((i) => i.id === claim.itemId);
            const possibleMatches = targetItem
              ? findTopMatchesForItem(targetItem, items, 25, 2)
              : [];
            const linkedMatch = claim.matchedCounterpartId
              ? items.find((i) => i.id === claim.matchedCounterpartId)
              : undefined;

            return (
            <div key={claim.id} className="glass-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Link
                    to={`/items/${claim.itemId}`}
                    className="text-sm font-bold text-slate-900 hover:text-cyan-500 dark:text-white"
                  >
                    {claim.itemTitle}
                  </Link>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Claimant: <strong>{claim.claimantName}</strong> ({claim.claimantRollNumber}) •
                    Finder: <strong>{claim.finderName}</strong> • Zone: {claim.campusZone}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-900/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-cyan-700 dark:bg-white/10 dark:text-cyan-300">
                    OTP: {claim.handoverOtp}
                  </span>
                  <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase text-cyan-700 dark:text-cyan-300">
                    {claim.status}
                  </span>
                </div>
              </div>

              <p className="rounded-xl bg-slate-100/75 p-2.5 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-300">
                <strong>Verification Answer:</strong> {claim.verificationAnswer}
              </p>

              {/* Inspect Possible Smart Matches */}
              {(linkedMatch || possibleMatches.length > 0) && (
                <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-2.5 text-xs space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                    Possible Smart Matches
                  </p>
                  {linkedMatch && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-800 dark:text-slate-200">
                        Linked Report: <strong>{linkedMatch.title}</strong> ({linkedMatch.campusZone})
                      </span>
                      <Link
                        to={`/items/${linkedMatch.id}`}
                        className="font-bold text-cyan-600 hover:underline dark:text-cyan-300 shrink-0"
                      >
                        Inspect Match
                      </Link>
                    </div>
                  )}
                  {possibleMatches
                    .filter((m) => m.candidateItem.id !== linkedMatch?.id)
                    .map((m) => (
                      <div key={m.candidateItem.id} className="flex items-center justify-between gap-2">
                        <span className="text-slate-700 dark:text-slate-300">
                          <strong>{m.score}% Match</strong> • {m.candidateItem.title} (
                          {m.candidateItem.campusZone})
                        </span>
                        <Link
                          to={`/items/${m.candidateItem.id}`}
                          className="font-bold text-cyan-600 hover:underline dark:text-cyan-300 shrink-0"
                        >
                          Inspect Match
                        </Link>
                      </div>
                    ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {claim.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateClaimStatus(claim.id, 'approved')}
                      className="btn-gradient py-1.5 text-xs"
                    >
                      Approve Claim
                    </button>
                    <button
                      type="button"
                      onClick={() => updateClaimStatus(claim.id, 'rejected')}
                      className="btn-glass border-rose-500/35 py-1.5 text-xs text-rose-600 dark:text-rose-300"
                    >
                      Reject Claim
                    </button>
                  </>
                )}

                {claim.status === 'approved' && (
                  <>
                    <KeyRound className="h-4 w-4 text-emerald-500" />
                    <input
                      type="text"
                      maxLength={4}
                      value={otpInputs[claim.id] || ''}
                      onChange={(e) =>
                        setOtpInputs((prev) => ({ ...prev, [claim.id]: e.target.value }))
                      }
                      placeholder="4-digit OTP"
                      className="glass-input max-w-[140px] py-1 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => verifyHandoverOtp(claim.id, otpInputs[claim.id] || '')}
                      className="btn-gradient py-1.5 text-xs"
                    >
                      Confirm OTP Handover
                    </button>
                  </>
                )}
              </div>
            </div>
          );
          })}
        </div>
      )}

      {tab === 'users' && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/70 bg-slate-100/70 text-[11px] uppercase tracking-wider text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Roll No / Staff ID</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Role Assignment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10">
                {users.map((u) => (
                  <tr key={u.uid} className="hover:bg-slate-900/5 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-cyan-700 dark:text-cyan-300">
                      {u.rollNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{u.department}</td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Assign role for ${u.name}`}
                        value={u.role}
                        onChange={(e) => updateUserRole(u.uid, e.target.value as UserRole)}
                        className="glass-input max-w-[150px] py-1 text-xs font-bold uppercase"
                      >
                        <option value="student" className="bg-slate-900 text-white">
                          Student
                        </option>
                        <option value="faculty" className="bg-slate-900 text-white">
                          Faculty
                        </option>
                        <option value="admin" className="bg-slate-900 text-white">
                          Admin
                        </option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="glass-card p-4 space-y-2.5">
          {adminLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col gap-1 rounded-xl border border-slate-200/70 bg-white/50 p-3 text-xs dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <History className="mt-0.5 h-4 w-4 text-violet-500 shrink-0" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {log.action}{' '}
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      by {log.actorName} ({log.actorRole})
                    </span>
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">{log.details}</p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                {new Date(log.timestamp).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Edit Report Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <form onSubmit={handleSaveEdit} className="glass-card w-full max-w-lg p-5 space-y-3.5">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Edit &amp; Verify Report
            </h3>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Title
              </label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                SICET Campus Zone
              </label>
              <select
                value={editZone}
                onChange={(e) => setEditZone(e.target.value as CampusZone)}
                className="glass-input"
              >
                {CAMPUS_ZONES.map((z) => (
                  <option key={z} value={z} className="bg-slate-900 text-white">
                    {z}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="glass-input resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="btn-glass text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-gradient text-xs">
                Save &amp; Verify
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmation Dialog for Remove */}
      <ConfirmDialog
        open={Boolean(confirmRemoveId)}
        title="Remove Campus Report?"
        description="This hides the item from the public campus feed and records the moderation action in the Audit Trail."
        confirmLabel="Remove Report"
        danger
        onCancel={() => setConfirmRemoveId(null)}
        onConfirm={() => {
          if (confirmRemoveId) moderateItem(confirmRemoveId, 'remove');
          setConfirmRemoveId(null);
        }}
      />
    </div>
  );
};
