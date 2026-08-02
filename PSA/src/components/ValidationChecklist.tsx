"use client";

import type { RuleResult } from "@/lib/password/types";

type ValidationChecklistProps = {
  checks: RuleResult[];
};

export function ValidationChecklist({ checks }: ValidationChecklistProps) {
  // Separate checks into categories for dynamic grid layout
  const charChecks = checks.filter(c => ["uppercase", "lowercase", "numbers", "symbols"].includes(c.id));
  const securityChecks = checks.filter(c => ["length", "not-common", "no-patterns"].includes(c.id));

  return (
    <div className="space-y-4">
      {/* Category 1: Key Security Indicators */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Key Requirements
        </h4>
        <div className="grid gap-2">
          {securityChecks.map((check) => (
            <div
              key={check.id}
              className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-all duration-300 ${
                check.passed
                  ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-300"
                  : "bg-red-500/5 border-red-500/10 text-red-300"
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  check.passed
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-red-500/15 text-red-400"
                }`}
              >
                {check.passed ? (
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-200">{check.label}</p>
                <p className="text-xs text-slate-400">{check.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category 2: Character Sets (2x2 Grid) */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Character Diversity
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {charChecks.map((check) => (
            <div
              key={check.id}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-all duration-300 ${
                check.passed
                  ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-300"
                  : "bg-slate-900/50 border-slate-800/80 text-slate-500"
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  check.passed
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-slate-800 text-slate-600"
                }`}
              >
                {check.passed ? (
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </span>
              <span className="text-xs font-medium text-slate-300">{check.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

