"use client";

import { useState } from "react";

/**
 * Interactive preview of the real VolumeBoost controls (same ranges and
 * behaviour as the macOS app: boost 100-400% in 10% steps, on/off switch).
 * It only previews the UI in the browser; the actual app applies the gain
 * to all Mac sound.
 */
export default function BoostPreview() {
  const [gain, setGain] = useState(200);
  const [on, setOn] = useState(true);

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl bg-[#1c1c1e] text-white shadow-[0_24px_60px_rgba(0,0,0,0.35)] ring-1 ring-black/20 dark:ring-white/15">
      <div className="grid grid-cols-[52px_1fr_52px] items-center border-b border-white/10 px-4 py-3">
        <span className="flex items-center gap-2" aria-hidden>
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        </span>
        <span className="text-center text-sm font-medium text-white/80">VolumeBoost</span>
        <span aria-hidden />
      </div>

      <div className="px-6 py-6 text-center">
        <svg className="mx-auto text-[#0a84ff]" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" stroke="none" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.4 5.6a9 9 0 0 1 0 12.8" />
        </svg>

        <p className="mt-3 text-3xl font-semibold tabular-nums" aria-live="polite">
          Boost: {gain}%
        </p>

        <div className="mt-5 flex items-center gap-3">
          <span className="w-8 shrink-0 text-right text-xs tabular-nums text-white/50">100%</span>
          <input
            type="range"
            min={100}
            max={400}
            step={10}
            value={gain}
            disabled={!on}
            onChange={(e) => setGain(Number(e.target.value))}
            aria-label="Volume boost, percent"
            className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/25 accent-[#0a84ff] disabled:cursor-not-allowed disabled:opacity-40"
          />
          <span className="w-8 shrink-0 text-xs tabular-nums text-white/50">400%</span>
        </div>

        <div className="mt-5 flex items-center justify-center gap-3">
          <span className="text-sm text-white/80">Boost</span>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label="Preview boost on or off"
            onClick={() => setOn((v) => !v)}
            className={`relative h-7 w-12 rounded-full transition-colors ${on ? "bg-[#30d158]" : "bg-white/25"}`}
          >
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
          </button>
        </div>

        <p className="mt-4 text-sm text-white/50" role="status">
          {on ? "Boosting all sound on this Mac." : "Boost is off — sound is normal."}
        </p>
      </div>
    </div>
  );
}
