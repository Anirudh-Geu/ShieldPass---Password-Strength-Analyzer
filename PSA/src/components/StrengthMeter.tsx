"use client";

import type { StrengthLevel } from "@/lib/password/types";

type StrengthMeterProps = {
  score: number;
  strength: StrengthLevel;
  hasInput?: boolean;
};

const STRENGTH_CONFIG: Record<
  StrengthLevel,
  { 
    label: string; 
    color: string; 
    stroke: string; 
    glow: string; 
    bg: string;
    description: string;
    shieldSvg: React.ReactNode;
  }
> = {
  weak: { 
    label: "Weak", 
    color: "text-red-400", 
    stroke: "#f87171",
    glow: "shadow-red-500/20 border-red-500/30 bg-red-500/5",
    bg: "bg-red-500",
    description: "Easily cracked. Avoid using this password.",
    shieldSvg: (
      <svg className="w-8 h-8 text-red-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    )
  },
  fair: { 
    label: "Fair", 
    color: "text-amber-400", 
    stroke: "#fbbf24",
    glow: "shadow-amber-500/20 border-amber-500/30 bg-amber-500/5",
    bg: "bg-amber-500",
    description: "Slightly protected but easily guessed by dictionary attacks.",
    shieldSvg: (
      <svg className="w-8 h-8 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    )
  },
  good: { 
    label: "Good", 
    color: "text-lime-400", 
    stroke: "#a3e635",
    glow: "shadow-lime-500/20 border-lime-500/30 bg-lime-500/5",
    bg: "bg-lime-500",
    description: "Solid complexity. Meets average security needs.",
    shieldSvg: (
      <svg className="w-8 h-8 text-lime-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    )
  },
  strong: { 
    label: "Strong", 
    color: "text-emerald-400", 
    stroke: "#34d399",
    glow: "shadow-emerald-500/35 border-emerald-500/35 bg-emerald-500/5",
    bg: "bg-emerald-500",
    description: "Highly secure. Excellent protection against brute force attacks.",
    shieldSvg: (
      <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    )
  },
};

export function StrengthMeter({ score, strength, hasInput }: StrengthMeterProps) {
  const activeScore = hasInput ? score : 0;
  const activeStrength = hasInput ? strength : "weak";
  const config = STRENGTH_CONFIG[activeStrength];

  // SVG Radial Gauge Math
  const radius = 36;
  const strokeWidth = 6;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * activeScore) / 100;

  return (
    <div className="glass-panel rounded-2xl p-6 shadow-2xl flex flex-col md:flex-row items-center gap-6">
      {/* Radial Gauge */}
      <div className="relative flex items-center justify-center select-none">
        <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 88 88">
          {/* Inner track circle */}
          <circle
            cx="44"
            cy="44"
            r={radius}
            strokeWidth={strokeWidth}
            className="stroke-slate-800 fill-none"
          />
          {/* Outer active circle */}
          <circle
            cx="44"
            cy="44"
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            stroke={config.stroke}
            className="fill-none transition-all duration-500 ease-out"
          />
        </svg>
        {/* Core display */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold tracking-tight text-slate-100 font-mono">
            {activeScore}
          </span>
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 -mt-1">
            score
          </span>
        </div>
      </div>

      {/* Strength details */}
      <div className="flex-1 text-center md:text-left space-y-1.5 w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-1">
          <div className="flex items-center justify-center md:justify-start gap-2.5">
            <div className={`p-2 rounded-xl border shadow-lg ${config.glow} animate-shield-float`}>
              {config.shieldSvg}
            </div>
            <div>
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase block">
                Security Level
              </span>
              <span className={`text-xl font-black tracking-wide ${config.color}`}>
                {config.label}
              </span>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-400 max-w-sm">
          {config.description}
        </p>

        {/* Small inline line bar under descriptions as secondary support */}
        <div className="pt-2">
          <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${config.bg}`}
              style={{ width: `${activeScore}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

