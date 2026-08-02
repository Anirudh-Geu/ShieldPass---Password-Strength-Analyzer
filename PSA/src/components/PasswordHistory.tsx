"use client";

import { useState } from "react";
import type { PasswordHistoryEntry } from "@/lib/password/types";

type PasswordHistoryProps = {
  count: number;
  entries: PasswordHistoryEntry[];
  isReused: boolean;
  loading?: boolean;
  onDeleteEntry: (id: number) => Promise<void>;
  onClearHistory: () => Promise<void>;
};

export function PasswordHistory({
  count,
  entries,
  isReused,
  loading,
  onDeleteEntry,
  onClearHistory,
}: PasswordHistoryProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await onDeleteEntry(id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      await onClearHistory();
      setShowClearConfirm(false);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-indigo-400">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          <h3 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
            Hashed History
          </h3>
        </div>
        <span className="rounded-full bg-indigo-500/10 border border-indigo-500/25 px-2 py-0.5 text-xs font-bold text-indigo-400 font-mono">
          {loading ? "..." : count}
        </span>
      </div>

      {isReused && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-300 flex gap-2 items-start shadow-md shadow-amber-500/5 animate-pulse">
          <svg className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="font-semibold">Reuse detected!</p>
            <p className="text-slate-400">This password matches a previously saved hash. Saving is disabled.</p>
          </div>
        </div>
      )}

      <p className="text-[10px] text-slate-500 leading-normal">
        Only cryptographic bcrypt hashes are stored. Plaintext passwords are never saved.
      </p>

      {entries.length > 0 ? (
        <div className="space-y-3">
          <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between rounded-xl border border-slate-900 bg-slate-950/40 hover:bg-slate-950/80 px-3.5 py-2.5 text-xs transition"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold text-slate-300">Hash ID #{entry.id}</span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(entry.createdAt).toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  disabled={deletingId !== null}
                  className="text-slate-500 hover:text-red-400 transition p-1 hover:bg-red-500/10 rounded-lg disabled:opacity-30"
                  title="Delete from history"
                >
                  {deletingId === entry.id ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M9 11l3 3L22 4" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className="pt-2 border-t border-slate-800/80">
            {showClearConfirm ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={clearing}
                  className="flex-1 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-xs py-2 transition"
                >
                  {clearing ? "Clearing..." : "Yes, Clear All"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  disabled={clearing}
                  className="flex-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs py-2 transition"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                className="w-full text-center text-slate-500 hover:text-slate-300 font-medium text-xs py-1.5 transition"
              >
                Clear History
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-6 text-center text-slate-600">
          <svg className="w-8 h-8 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <p className="text-xs">No stored hashes. Try saving a password.</p>
        </div>
      )}
    </div>
  );
}

