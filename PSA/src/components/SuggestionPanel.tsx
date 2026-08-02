"use client";

import { useState } from "react";

type SuggestionPanelProps = {
  suggestions: string[];
  alternatives: string[];
  onUseAlternative: (password: string) => void;
};

export function SuggestionPanel({
  suggestions,
  alternatives,
  onUseAlternative,
}: SuggestionPanelProps) {
  const [copiedAlt, setCopiedAlt] = useState<string | null>(null);

  if (suggestions.length === 0 && alternatives.length === 0) return null;

  const handleCopyAlt = async (e: React.MouseEvent, alt: string) => {
    e.stopPropagation(); // Avoid triggering onUseAlternative when copying
    try {
      await navigator.clipboard.writeText(alt);
      setCopiedAlt(alt);
      setTimeout(() => setCopiedAlt(null), 2000);
    } catch (err) {
      console.error("Failed to copy suggestion:", err);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center gap-2">
        <span className="text-indigo-400">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </span>
        <h3 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
          Security Suggestions & Alternatives
        </h3>
      </div>

      {suggestions.length > 0 && (
        <ul className="space-y-2">
          {suggestions.map((suggestion, i) => (
            <li key={i} className="flex items-start gap-2.5 text-xs text-slate-400">
              <svg className="w-4 h-4 text-indigo-500/80 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
              <span>{suggestion}</span>
            </li>
          ))}
        </ul>
      )}

      {alternatives.length > 0 && (
        <div className="space-y-2.5 pt-1.5 border-t border-slate-800/80">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Suggested Cryptographic Alternatives
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {alternatives.map((alt) => (
              <div
                key={alt}
                onClick={() => onUseAlternative(alt)}
                className="group relative cursor-pointer flex items-center justify-between rounded-xl border border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 hover:border-indigo-500/40 px-3.5 py-2.5 transition-all duration-200"
              >
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase mb-0.5">
                    Click to Use
                  </span>
                  <span className="font-mono text-xs text-indigo-300 font-bold tracking-wider select-all">
                    {alt}
                  </span>
                </div>

                {/* Copy Alt inside the card */}
                <button
                  type="button"
                  onClick={(e) => handleCopyAlt(e, alt)}
                  className="text-slate-500 group-hover:text-indigo-400 transition p-1.5 hover:bg-indigo-500/20 rounded-lg"
                  title="Copy to clipboard"
                >
                  {copiedAlt === alt ? (
                    <span className="absolute -top-7 right-2 bg-indigo-600 text-white text-[9px] px-1.5 py-0.5 rounded font-sans shadow-md">
                      Copied
                    </span>
                  ) : null}
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

