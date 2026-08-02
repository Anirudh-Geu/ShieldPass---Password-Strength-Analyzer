"use client";

import { useCallback, useEffect, useState } from "react";
import { PasswordInput } from "@/components/PasswordInput";
import { PasswordGenerator } from "@/components/PasswordGenerator";
import { StrengthMeter } from "@/components/StrengthMeter";
import { ValidationChecklist } from "@/components/ValidationChecklist";
import { SuggestionPanel } from "@/components/SuggestionPanel";
import { PasswordHistory } from "@/components/PasswordHistory";
import type {
  AnalyzeApiResponse,
  PasswordHistoryResponse,
} from "@/lib/password/types";

const EMPTY_ANALYSIS: AnalyzeApiResponse = {
  score: 0,
  strength: "weak",
  checks: [],
  entropyBits: 0,
  crackTimeEstimate: "Instant",
  isCommon: false,
  hasRepeatingPattern: false,
  suggestions: [],
  generatedAlternatives: [],
  isReused: false,
};

export default function Home() {
  const [password, setPassword] = useState("");
  const [analysis, setAnalysis] = useState<AnalyzeApiResponse>(EMPTY_ANALYSIS);
  const [history, setHistory] = useState<PasswordHistoryResponse>({
    count: 0,
    entries: [],
  });
  const [saving, setSaving] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/passwords");
      if (res.ok) {
        setHistory(await res.json());
      }
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const triggerAnalyze = useCallback(async (pwd: string) => {
    if (!pwd) {
      setAnalysis(EMPTY_ANALYSIS);
      return;
    }
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pwd }),
      });
      if (res.ok) {
        setAnalysis(await res.json());
      }
    } catch (err) {
      console.error("Failed to analyze password", err);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    if (!password) {
      setAnalysis(EMPTY_ANALYSIS);
      return;
    }

    const timer = setTimeout(() => {
      triggerAnalyze(password);
    }, 300);

    return () => clearTimeout(timer);
  }, [password, triggerAnalyze]);

  const handleSave = async () => {
    if (!password) return;
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const res = await fetch("/api/passwords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (res.ok) {
        setSaveMessage(data.message);
        await fetchHistory();
        // Re-analyze to update reuse warning immediately
        await triggerAnalyze(password);
      } else {
        setSaveError(data.error ?? "Failed to save password");
      }
    } catch {
      setSaveError("Network error while saving password");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (id: number) => {
    try {
      const res = await fetch(`/api/passwords?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchHistory();
        // Re-analyze password to clear isReused warning if deleted entry matches current password
        await triggerAnalyze(password);
      }
    } catch (err) {
      console.error("Failed to delete password hash:", err);
    }
  };

  const handleClearHistory = async () => {
    try {
      const res = await fetch("/api/passwords", {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchHistory();
        // Re-analyze password to clear isReused warning
        await triggerAnalyze(password);
      }
    } catch (err) {
      console.error("Failed to clear password history:", err);
    }
  };

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col justify-between">
      <div className="w-full">
        {/* Modern Premium Header */}
        <header className="mb-10 text-center sm:text-left flex flex-col sm:flex-row items-center sm:justify-between gap-4 pb-6 border-b border-slate-900">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg className="w-5.5 h-5.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white flex flex-wrap items-baseline justify-center sm:justify-start gap-x-1.5 gap-y-0.5 font-mono leading-tight">
                ShieldPass
              </h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide">
                PASSWORD STRENGTH & REUSE ANALYZER
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-400 font-mono tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            System Secured
          </div>
        </header>

        {/* Responsive Core Layout Grid */}
        <div className="grid gap-6 lg:grid-cols-3 items-start">
          {/* Main Analyzer Core (Left / Center) */}
          <div className="space-y-6 lg:col-span-2">
            <div className="glass-panel rounded-2xl p-6 space-y-6">
              {/* Custom Input */}
              <PasswordInput
                value={password}
                onChange={setPassword}
                disabled={saving}
              />

              {/* Strength Meter circle & shields */}
              <StrengthMeter
                score={analysis.score}
                strength={analysis.strength}
                hasInput={password.length > 0}
              />

              {/* Entropy and Cracktime Cards */}
              {password && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="glass-panel bg-slate-950/40 rounded-xl p-4 flex items-center justify-between border-slate-900">
                    <div>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        Entropy Value
                      </p>
                      <p className="text-lg font-bold text-indigo-300 font-mono mt-0.5">
                        {analysis.entropyBits} bits
                      </p>
                    </div>
                    <div className="h-9 w-9 rounded-lg bg-indigo-500/5 border border-indigo-500/15 flex items-center justify-center text-indigo-400 text-xs font-bold font-mono">
                      H(x)
                    </div>
                  </div>
                  <div className="glass-panel bg-slate-950/40 rounded-xl p-4 flex items-center justify-between border-slate-900">
                    <div>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        Estimated Crack Time
                      </p>
                      <p className="text-sm font-bold text-indigo-300 mt-1">
                        {analysis.crackTimeEstimate}
                      </p>
                    </div>
                    <div className="h-9 w-9 rounded-lg bg-indigo-500/5 border border-indigo-500/15 flex items-center justify-center text-indigo-400">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
              )}

              {/* Active Rules Checklist */}
              {password && analysis.checks.length > 0 && (
                <ValidationChecklist checks={analysis.checks} />
              )}

              {/* Suggestions Alternatives */}
              <SuggestionPanel
                suggestions={analysis.suggestions}
                alternatives={analysis.generatedAlternatives}
                onUseAlternative={setPassword}
              />

              {/* Save Button Action */}
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!password || saving || analysis.isReused}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-sm font-semibold py-3 text-white transition disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:from-indigo-600 disabled:hover:to-purple-600 shadow-lg shadow-indigo-600/10 hover:shadow-xl hover:shadow-indigo-600/20"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  {saving ? "Hashing & Saving..." : "Save Securely to Reuse Prevention"}
                </button>

                {saveMessage && (
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-2.5 text-xs text-emerald-400 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    {saveMessage}
                  </div>
                )}
                {saveError && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-xs text-red-400 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    {saveError}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Hand Sidebar (Generator & History & Cryptography basics) */}
          <aside className="space-y-6 col-span-1">
            {/* Custom Interactive Generator */}
            <PasswordGenerator onApply={setPassword} />

            {/* Custom Interactive Hashed History */}
            <PasswordHistory
              count={history.count}
              entries={history.entries}
              isReused={analysis.isReused}
              loading={historyLoading}
              onDeleteEntry={handleDeleteEntry}
              onClearHistory={handleClearHistory}
            />

            {/* Cryptography Basics Accordion/Details */}
            <div className="glass-panel glass-panel-hover rounded-2xl p-5">
              <details className="group">
                <summary className="cursor-pointer flex items-center justify-between text-xs font-semibold tracking-wider text-slate-400 uppercase select-none list-none">
                  <span>Cryptography Core Basics</span>
                  <span className="text-slate-500 group-open:rotate-180 transition-transform duration-200">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </summary>
                <div className="mt-3.5 space-y-3.5 text-xs text-slate-400 border-t border-slate-900 pt-3.5 leading-relaxed">
                  <div>
                    <strong className="text-slate-200 block mb-0.5">Hashing vs Encryption:</strong>
                    Passwords are converted into one-way SHA-256 hashes inside bcrypt. They cannot be decrypted or mapped back to their original plaintext keys.
                  </div>
                  <div>
                    <strong className="text-slate-200 block mb-0.5">Adaptive Salts:</strong>
                    bcrypt hashes inject unique salts to thwart precomputed lookup (rainbow table) attacks, even if two passwords are identical.
                  </div>
                  <div>
                    <strong className="text-slate-200 block mb-0.5">Entropy Value:</strong>
                    Entropy ($H$) is calculated as $L \times \log_2(R)$, penalized by patterns. A higher entropy count implies wider character spaces and stronger resistance to brute-forcing.
                  </div>
                  <div>
                    <strong className="text-slate-200 block mb-0.5">Dictionary Blacklisting:</strong>
                    This system compares candidate inputs against common dictionary leaks to ensure users avoid standard patterns like &quot;qwerty&quot; or &quot;password123&quot;.
                  </div>
                </div>
              </details>
            </div>
          </aside>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 pt-6 border-t border-slate-950 text-center text-[10px] text-slate-600 font-mono tracking-widest">
        &copy; {new Date().getFullYear()} SHIELDPASS. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}

