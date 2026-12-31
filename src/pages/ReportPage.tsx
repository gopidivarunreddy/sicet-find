import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  EyeOff,
  FileCheck2,
  Flame,
  HelpCircle,
  MapPin,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Upload,
  WifiOff,
  X
} from 'lucide-react';
import { CAMPUS_ZONES, ITEM_CATEGORIES } from '../data/sicetConstants';
import { useApp } from '../context/AppContext';
import { hasGeminiKey, scanSicetIdCard } from '../services/geminiScanner';
import { CampusZone, ItemCategory, ItemType } from '../types';
import { compressImageFile, formatBytesKB } from '../utils/imageCompression';

function toLocalDateTimeInput(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export const ReportPage: React.FC = () => {
  const { mode } = useParams<{ mode?: string }>();
  const navigate = useNavigate();
  const { isLiveFirebaseMode, currentUser, createItemReport, effectiveOnline, showToast } = useApp();

  const initialType: ItemType = mode === 'lost' ? 'lost' : 'found';
  const [reportType, setReportType] = useState<ItemType>(initialType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('ID Cards');
  const [description, setDescription] = useState('');
  const [campusZone, setCampusZone] = useState<CampusZone>('Central Library');
  const [locationDetail, setLocationDetail] = useState('');
  const [dateOccurred, setDateOccurred] = useState(() => toLocalDateTimeInput());
  const [verificationQuestion, setVerificationQuestion] = useState('');
  const [verificationHint, setVerificationHint] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [urgent, setUrgent] = useState(false);

  // Image + ID Card Scanner State
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);
  const [extractedRollNumber, setExtractedRollNumber] = useState('');
  const [extractedName, setExtractedName] = useState('');
  const [scanStatusMessage, setScanStatusMessage] = useState<string | null>(null);
  const [scanningId, setScanningId] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setReportType(mode === 'lost' ? 'lost' : 'found');
  }, [mode]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressImageFile(file, 800, 0.65);
      setPhotoDataUrl(compressed.dataUrl);
      setCompressionInfo(
        `Canvas compressed: ${formatBytesKB(compressed.originalBytes)} → ${formatBytesKB(
          compressed.compressedBytes
        )} (${compressed.width}×${compressed.height}px)`
      );

      if (category === 'ID Cards') {
        setScanningId(true);
        const scan = await scanSicetIdCard(compressed.dataUrl, effectiveOnline, file.name);
        setScanStatusMessage(scan.message);
        if (scan.rollNumber) setExtractedRollNumber(scan.rollNumber);
        if (scan.studentName) setExtractedName(scan.studentName);
        setScanningId(false);
      }
    } catch (err) {
      showToast(
        'Photo Upload Failed',
        err instanceof Error ? err.message : 'Please select a valid JPEG/PNG image.',
        'error'
      );
      setScanningId(false);
    }
  };

  const handleManualIdScan = async () => {
    if (!photoDataUrl) return;
    setScanningId(true);
    const scan = await scanSicetIdCard(photoDataUrl, effectiveOnline, `${title} ${description}`);
    setScanStatusMessage(scan.message);
    if (scan.rollNumber) setExtractedRollNumber(scan.rollNumber);
    if (scan.studentName) setExtractedName(scan.studentName);
    setScanningId(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setSubmitting(true);
    try {
      const created = await createItemReport({
        type: reportType,
        title,
        category,
        description,
        campusZone,
        locationDetail,
        dateOccurred: new Date(dateOccurred).toISOString(),
        photoDataUrl,
        verificationQuestion: reportType === 'found' ? verificationQuestion : undefined,
        verificationHint: reportType === 'lost' ? verificationHint : undefined,
        anonymous: reportType === 'found' ? anonymous : false,
        urgent,
        extractedRollNumber: category === 'ID Cards' ? extractedRollNumber : undefined,
        extractedName: category === 'ID Cards' ? extractedName : undefined
      });
      navigate(`/items/${created.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Mode Switch Header */}
      <div className="glass-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
              reportType === 'found'
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
            }`}
          >
            {reportType === 'found' ? 'Found Something?' : 'Lost Something?'}
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            {reportType === 'found' ? 'Found Something? Report It' : 'Report a Lost Campus Item'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {reportType === 'found'
              ? 'Publishes live immediately with auto privacy-blur & enters Admin Moderation queue.'
              : 'Automatically runs Weighted Smart Matching across SICET Found reports.'}
          </p>
        </div>

        <div className="flex rounded-full border border-slate-300/70 bg-slate-100/80 p-1 dark:border-white/15 dark:bg-slate-950/60 shrink-0">
          <Link
            to="/report/lost"
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              reportType === 'lost'
                ? 'bg-rose-500 text-white shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            I Lost Item
          </Link>
          <Link
            to="/report/found"
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              reportType === 'found'
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            I Found Item
          </Link>
        </div>
      </div>

      {/* Offline Resilience Notice */}
      {isLiveFirebaseMode && !currentUser && (
        <div className="glass-card flex flex-wrap items-center justify-between gap-3 border-cyan-500/40 bg-cyan-500/15 p-4 text-xs">
          <span className="font-semibold text-slate-800 dark:text-cyan-100">
            Please sign in with your SICET account before submitting a live campus report.
          </span>
          <Link to="/auth" className="btn-gradient py-1.5 text-xs">
            Sign In / Register
          </Link>
        </div>
      )}

      {!effectiveOnline && (
        <div className="glass-card flex items-center gap-3 border-amber-500/40 bg-amber-500/15 p-4 text-xs text-amber-900 dark:text-amber-200">
          <WifiOff className="h-5 w-5 shrink-0 text-amber-500" />
          <span>
            <strong>Zero-Signal Jammer Mode Active:</strong> Submitting this form saves directly to
            your Pending Sync Outbox, displays immediately in the feed, and auto-syncs when signal
            returns.
          </span>
        </div>
      )}

      {/* Frosted Reporting Card with subtle 3D Crystal Accents */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-5 top-12 hidden h-20 w-20 rotate-12 rounded-2xl opacity-75 blur-[1px] sm:block"
          style={{
            background:
              'linear-gradient(135deg, rgba(236, 72, 153, 0.75), rgba(139, 92, 246, 0.65))'
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-4 hidden h-20 w-20 rounded-full opacity-80 sm:block"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, #F9A8D4 0%, #A855F7 55%, #312E81 100%)'
          }}
        />

      <form onSubmit={handleSubmit} className="glass-card relative z-10 p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              Item Name *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                reportType === 'found'
                  ? 'e.g., II-II CSE College ID Card or Casio fx-991EX'
                  : 'e.g., Lost Lenovo 65W Laptop Charger'
              }
              className="glass-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ItemCategory)}
              className="glass-input"
            >
              {ITEM_CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-slate-900 text-white">
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              SICET Campus Zone *
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />
              <select
                value={campusZone}
                onChange={(e) => setCampusZone(e.target.value as CampusZone)}
                className="glass-input pl-9"
              >
                {CAMPUS_ZONES.map((z) => (
                  <option key={z} value={z} className="bg-slate-900 text-white">
                    {z}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              Specific Hall / Room / Landmark
            </label>
            <input
              type="text"
              value={locationDetail}
              onChange={(e) => setLocationDetail(e.target.value)}
              placeholder="e.g., 2nd Floor Reading Hall, Lab 304, Bus Bay #7"
              className="glass-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              Date &amp; Time *
            </label>
            <input
              type="datetime-local"
              required
              value={dateOccurred}
              onChange={(e) => setDateOccurred(e.target.value)}
              className="glass-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
            Description &amp; Identifying Details *
          </label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe color, brand, cover marks, or circumstances (phone numbers are auto-masked publicly)..."
            className="glass-input resize-none"
          />
        </div>

        {/* AI ID Card Scanner + Privacy Blur Section when Category is ID Cards */}
        {category === 'ID Cards' && (
          <div className="rounded-2xl border border-cyan-500/35 bg-cyan-500/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ScanLine className="h-5 w-5 text-cyan-500" />
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    AI ID Card Scanner &amp; Privacy Guard
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    {effectiveOnline && hasGeminiKey()
                      ? 'Gemini Vision enabled: auto-extracts SICET Roll No and blurs sensitive details.'
                      : 'Offline / No API Key fallback: Privacy blur applies automatically; enter Roll No manually below.'}
                  </p>
                </div>
              </div>

              {photoDataUrl && (
                <button
                  type="button"
                  onClick={handleManualIdScan}
                  disabled={scanningId}
                  className="btn-glass py-1.5 text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-500" />
                  {scanningId ? 'Scanning...' : 'Scan ID Card'}
                </button>
              )}
            </div>

            {scanStatusMessage && (
              <p className="rounded-xl bg-white/60 px-3 py-2 text-[11px] font-medium text-slate-700 dark:bg-slate-950/60 dark:text-cyan-200">
                {scanStatusMessage}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  SICET Roll Number (Auto-masked on public feed)
                </label>
                <input
                  type="text"
                  value={extractedRollNumber}
                  onChange={(e) => setExtractedRollNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. 23E41A05A2"
                  className="glass-input font-mono uppercase"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Name Printed on Card (Optional)
                </label>
                <input
                  type="text"
                  value={extractedName}
                  onChange={(e) => setExtractedName(e.target.value)}
                  placeholder="Student / Faculty Name"
                  className="glass-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* Photo Upload with Client-Side Canvas Compression */}
        <div className="space-y-2.5">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
            Photo Upload (Client-side compressed to ~100 KB for weak signal)
          </label>

          {!photoDataUrl ? (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300/80 bg-white/40 px-4 py-7 text-center transition hover:border-cyan-500/60 dark:border-white/20 dark:bg-white/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
                <Camera className="h-6 w-6" />
              </div>
              <p className="mt-2.5 text-xs font-bold text-slate-800 dark:text-white">
                Click to upload or capture item photo
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Resizes to ≤800px JPEG for fast upload on weak campus signal
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          ) : (
            <div className="glass-card p-3">
              <div className="relative h-52 w-full overflow-hidden rounded-xl bg-slate-950/60">
                <img
                  src={photoDataUrl}
                  alt="Uploaded preview"
                  className={`h-full w-full object-cover ${
                    category === 'ID Cards' ? 'blur-[6px] scale-105' : ''
                  }`}
                />
                {category === 'ID Cards' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/45 text-white">
                    <EyeOff className="h-6 w-6 text-cyan-300" />
                    <span className="mt-1 text-xs font-bold">
                      Auto Privacy Blur Applied for ID Card Safety
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPhotoDataUrl(undefined);
                    setCompressionInfo(null);
                  }}
                  aria-label="Remove uploaded photo"
                  className="absolute right-2.5 top-2.5 rounded-full bg-slate-950/80 p-1.5 text-white hover:bg-rose-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {compressionInfo && (
                <div className="mt-2 flex items-center justify-between text-[11px] text-emerald-600 dark:text-emerald-300">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <FileCheck2 className="h-3.5 w-3.5" /> {compressionInfo}
                  </span>
                  <label className="cursor-pointer font-bold text-cyan-600 hover:underline dark:text-cyan-300">
                    <Upload className="mr-1 inline h-3 w-3" /> Change Photo
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Ownership Verification Question (Found) or Verification Hint (Lost) */}
        {reportType === 'found' ? (
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <HelpCircle className="h-4 w-4 text-cyan-500" /> Ownership Verification Question *
            </label>
            <input
              type="text"
              required
              value={verificationQuestion}
              onChange={(e) => setVerificationQuestion(e.target.value)}
              placeholder='e.g., "What sticker, name, or mark is inside the cover?"'
              className="glass-input"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Claimants must answer this question before receiving a 4-digit Handover OTP.
            </p>
          </div>
        ) : (
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Private Ownership Hint (Optional)
            </label>
            <input
              type="text"
              value={verificationHint}
              onChange={(e) => setVerificationHint(e.target.value)}
              placeholder="e.g., Stickers, serial suffix, or unique mark only you know"
              className="glass-input"
            />
          </div>
        )}

        {/* Toggles: Urgent & Report Anonymously */}
        <div className="flex flex-wrap gap-4 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-300/70 bg-white/50 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:border-white/15 dark:bg-white/5 dark:text-slate-200">
            <input
              type="checkbox"
              checked={urgent}
              onChange={(e) => setUrgent(e.target.checked)}
              className="h-4 w-4 rounded accent-orange-500"
            />
            <Flame className="h-4 w-4 text-orange-500" /> Mark Urgent (Exam / Lab / ID Card)
          </label>

          {reportType === 'found' && (
            <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-300/70 bg-white/50 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:border-white/15 dark:bg-white/5 dark:text-slate-200">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="h-4 w-4 rounded accent-cyan-500"
              />
              <EyeOff className="h-4 w-4 text-cyan-500" /> Report Anonymously
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="submit" disabled={submitting} className="btn-gradient px-7 py-2.5 text-sm">
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit'}
            </button>

            {reportType === 'found' && (
              <>
                <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  OR
                </span>
                <button
                  type="button"
                  onClick={() => setAnonymous((a) => !a)}
                  className={`btn-glass px-4 py-2.5 text-xs font-bold ${
                    anonymous ? 'border-cyan-500 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200' : ''
                  }`}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  {anonymous ? 'Anonymous Active' : 'Be Anonymous'}
                </button>
              </>
            )}
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <AlertCircle className="h-3.5 w-3.5 text-cyan-500" />
            {reportType === 'found'
              ? 'Publishes live immediately • Auto-queued for Admin review'
              : 'Instant smart-match scoring enabled'}
          </span>
        </div>
      </form>
      </div>
    </div>
  );
};
