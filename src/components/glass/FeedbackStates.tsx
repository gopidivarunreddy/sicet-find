import React from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => (
  <div className="glass-card flex flex-col items-center justify-center px-6 py-12 text-center">
    <img
      src="/assets/illustrations/empty-state.svg"
      alt="No items found"
      className="h-32 w-auto opacity-90"
    />
    <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{title}</h3>
    <p className="mt-1 max-w-md text-xs sm:text-sm text-slate-600 dark:text-slate-300">
      {description}
    </p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  onRetry
}) => (
  <div className="glass-card flex flex-col items-center justify-center border-rose-500/35 px-6 py-12 text-center">
    <img
      src="/assets/illustrations/error-state.svg"
      alt="Error illustration"
      className="h-32 w-auto"
    />
    <h3 className="mt-4 text-base font-bold text-rose-700 dark:text-rose-300">{title}</h3>
    <p className="mt-1 max-w-md text-xs sm:text-sm text-slate-600 dark:text-slate-300">{message}</p>
    {onRetry && (
      <button type="button" onClick={onRetry} className="btn-glass mt-5 text-xs">
        Try Again
      </button>
    )}
  </div>
);

export const ItemGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="glass-card overflow-hidden animate-pulse">
        <div className="h-44 w-full bg-slate-300/40 dark:bg-slate-800/70" />
        <div className="space-y-3 p-4">
          <div className="h-4 w-24 rounded-full bg-slate-300/50 dark:bg-slate-800" />
          <div className="h-4 w-3/4 rounded bg-slate-300/60 dark:bg-slate-700" />
          <div className="h-3 w-full rounded bg-slate-300/40 dark:bg-slate-800" />
          <div className="h-3 w-1/2 rounded bg-slate-300/40 dark:bg-slate-800" />
        </div>
      </div>
    ))}
  </div>
);

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="glass-card w-full max-w-md p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                danger ? 'bg-rose-500/20 text-rose-500' : 'bg-cyan-500/20 text-cyan-500'
              }`}
            >
              {danger ? <AlertTriangle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel dialog"
            className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">{description}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="btn-glass text-xs">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-full px-4 py-2 text-xs font-bold text-white transition ${
              danger
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-gradient-to-r from-cyan-500 to-emerald-500 hover:brightness-110'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
