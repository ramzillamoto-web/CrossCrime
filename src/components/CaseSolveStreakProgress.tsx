import React, { useState } from 'react';
import { Flame, Link2, Lock, CheckCircle2, Shield, Sparkles, ChevronDown, ChevronUp, AlertCircle, Info } from 'lucide-react';
import { soundFx } from '../utils/audio';

interface CaseSolveStreakProgressProps {
  caseStreak: number;
  className?: string;
  variant?: 'banner' | 'card' | 'compact';
  onLinkClick?: (linkIndex: number) => void;
}

interface ChainMilestone {
  index: number; // 1-based (1 = 5 cases, 2 = 10 cases, etc.)
  casesRequired: number;
  title: string;
  metal: string;
  perk: string;
}

const CHAIN_MILESTONES: ChainMilestone[] = [
  { index: 1, casesRequired: 5, title: 'Iron Custody Clasp', metal: 'Wrought Iron', perk: '+15% Detective XP' },
  { index: 2, casesRequired: 10, title: 'Hardened Steel Shackle', metal: 'Carbon Steel', perk: '+25% Detective XP · Duster +1' },
  { index: 3, casesRequired: 15, title: 'Chrome Interlock Bond', metal: 'Reinforced Chrome', perk: '+35% Detective XP · Loupe Pulse' },
  { index: 4, casesRequired: 20, title: 'Golden Syndicate Breaker', metal: 'Titanium-Gold Alloy', perk: '+50% Detective XP · UV Boost' },
  { index: 5, casesRequired: 25, title: 'Master Chief Chain of Justice', metal: 'Obsidian Tungsten', perk: 'Legendary Sleuth Prestige' },
];

export const CaseSolveStreakProgress: React.FC<CaseSolveStreakProgressProps> = ({
  caseStreak,
  className = '',
  variant = 'banner',
}) => {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Math for 5-case chain links
  const completedLinks = Math.floor(caseStreak / 5);
  const currentLinkProgress = caseStreak % 5;
  const casesUntilNextLink = 5 - currentLinkProgress;
  const nextMilestoneCases = (completedLinks + 1) * 5;

  // Maximum milestones to show in the chain row (at least 5, or completedLinks + 2)
  const totalVisibleMilestones = Math.max(5, completedLinks + 1);
  const visibleMilestones: ChainMilestone[] = Array.from({ length: totalVisibleMilestones }, (_, i) => {
    const idx = i + 1;
    const existing = CHAIN_MILESTONES[i];
    if (existing) return existing;
    return {
      index: idx,
      casesRequired: idx * 5,
      title: `Reinforced Tier ${idx} Shackle`,
      metal: 'Tempered Alloy',
      perk: `+${Math.min(100, 50 + (idx - 4) * 10)}% Detective XP`,
    };
  });

  const handleToggleDetails = () => {
    soundFx.playClick();
    setIsDetailsOpen((prev) => !prev);
  };

  // Compact variant (e.g. for sidebar or compact headers)
  if (variant === 'compact') {
    return (
      <div
        className={`flex items-center gap-2 p-2 bg-[#141418] rounded-xl border border-[#dc2626] text-xs font-mono select-none text-white ${className}`}
        title={`Solve Streak: ${caseStreak} cases. Forged Chain Links: ${completedLinks} (every 5 cases)`}
      >
        <div className="flex items-center gap-1 text-[#f59e0b] font-bold">
          <Flame className="w-3.5 h-3.5 fill-current animate-pulse" />
          <span className="text-sm font-black text-white">{caseStreak}</span>
        </div>
        <span className="text-[#dc2626]">|</span>
        <div className="flex items-center gap-1">
          <Link2 className="w-3.5 h-3.5 text-white" />
          <span className="font-bold text-white">{completedLinks}</span>
          <span className="text-[10px] text-white/80 uppercase">
            {completedLinks === 1 ? 'Link' : 'Links'}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((pip) => (
            <span
              key={pip}
              className={`w-1.5 h-3 rounded-xs transition-all ${
                pip <= currentLinkProgress
                  ? 'bg-[#dc2626]'
                  : 'bg-[#2a2a35]'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full rounded-2xl bg-[#0e0e11]/95 border-2 border-[#dc2626] shadow-xl text-white font-typewriter overflow-hidden transition-all ${className}`}
    >
      {/* Top Header Row of the Chain Component */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3 sm:px-4 py-2.5 border-b border-[#dc2626]/50 bg-[#141418]">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#0e0e11] text-[#fde047] font-mono text-xs font-bold border border-[#f59e0b]/40 shadow-xs">
            <Flame className="w-3.5 h-3.5 text-[#f59e0b] fill-[#f59e0b] animate-pulse" />
            <span className="text-sm font-black tracking-tight">{caseStreak}</span>
            <span className="text-[10px] uppercase text-[#e2d7c5] tracking-wider">
              {caseStreak === 1 ? 'CASE' : 'CASES'}
            </span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="font-headline font-black text-xs sm:text-sm tracking-wide text-white">
              CHAIN OF CUSTODY
            </span>
            <span className="text-[10px] text-white/80 font-mono hidden xs:inline">
              · 1 LINK EVERY 5 CASES
            </span>
          </div>
        </div>

        {/* Right side stats & collapse toggle */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <span className="text-[11px] font-bold text-white bg-[#7c070e] px-2 py-0.5 rounded border border-[#dc2626]">
              {completedLinks} {completedLinks === 1 ? 'LINK FORGED' : 'LINKS FORGED'}
            </span>
            <span className="text-[10px] text-white/80 font-mono">
              ({currentLinkProgress}/5 to Link #{completedLinks + 1})
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleDetails}
            className="p-1 rounded-lg text-white hover:text-white hover:bg-[#7c070e] transition-colors"
            title={isDetailsOpen ? 'Collapse chain dossier' : 'Expand chain milestone dossier'}
          >
            {isDetailsOpen ? <ChevronUp className="w-4 h-4 text-white" /> : <ChevronDown className="w-4 h-4 text-white" />}
          </button>
        </div>
      </div>

      {/* Main Chain Visualizer Canvas / Interlocking Link Strip */}
      <div className="p-3 sm:p-4 bg-[#0e0e11]">
        {/* Horizontal Chain Tracks */}
        <div className="relative flex items-center gap-1 sm:gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {visibleMilestones.map((m, idx) => {
            const isCompleted = completedLinks >= m.index;
            const isCurrent = completedLinks === m.index - 1;
            const isLocked = completedLinks < m.index - 1;

            return (
              <React.Fragment key={m.index}>
                {/* Interlocking Link Node */}
                <div
                  className={`relative flex flex-col items-center shrink-0 p-2 sm:p-2.5 rounded-xl border-2 transition-all ${
                    isCompleted
                      ? 'bg-[#141418] text-[#fde047] border-amber-600 shadow-md ring-1 ring-amber-400/40'
                      : isCurrent
                      ? 'bg-[#7c070e] border-[#ff0000] text-white shadow-md ring-2 ring-red-500/40'
                      : 'bg-[#141418] border-dashed border-[#2a2a35] opacity-75 text-white/60'
                  }`}
                  style={{ minWidth: '120px' }}
                >
                  {/* Metal Rivet Stamp */}
                  <div className="absolute top-1 left-1.5 w-1.5 h-1.5 rounded-full bg-stone-400/40" />
                  <div className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full bg-stone-400/40" />

                  {/* Chain Shackle Icon / Status Graphic */}
                  <div className="relative my-1">
                    {/* Visual Chain Loop SVG */}
                    <svg
                      width="44"
                      height="28"
                      viewBox="0 0 44 28"
                      className="overflow-visible"
                    >
                      <defs>
                        <linearGradient id={`goldGrad-${m.index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#fef08a" />
                          <stop offset="50%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#b45309" />
                        </linearGradient>
                        <linearGradient id={`ironGrad-${m.index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#78716c" />
                          <stop offset="50%" stopColor="#44403c" />
                          <stop offset="100%" stopColor="#1c1917" />
                        </linearGradient>
                      </defs>

                      {/* Heavy Steel Chain Outer Ring */}
                      <rect
                        x="3"
                        y="3"
                        width="38"
                        height="22"
                        rx="11"
                        fill="none"
                        stroke={
                          isCompleted
                            ? `url(#goldGrad-${m.index})`
                            : isCurrent
                            ? '#dc2626'
                            : '#a8a29e'
                        }
                        strokeWidth="5"
                        strokeDasharray={isLocked ? '3 2' : 'none'}
                        className={isCompleted ? 'filter drop-shadow-[0_0_4px_rgba(245,158,11,0.6)]' : ''}
                      />

                      {/* Inner Opening / Clasp */}
                      <rect
                        x="9"
                        y="9"
                        width="26"
                        height="10"
                        rx="5"
                        fill={isCompleted ? '#1c1917' : '#ffffff'}
                        stroke={isCompleted ? '#f59e0b' : isCurrent ? '#fca5a5' : '#d6cbb8'}
                        strokeWidth="1.5"
                      />

                      {/* Center Shackle Rivet or Lock */}
                      {isCompleted ? (
                        <circle cx="22" cy="14" r="3" fill="#fbbf24" />
                      ) : isCurrent ? (
                        <circle cx="22" cy="14" r="2.5" fill="#dc2626" className="animate-ping" />
                      ) : (
                        <circle cx="22" cy="14" r="2" fill="#a8a29e" />
                      )}
                    </svg>

                    {/* Small Lock or Check Overlay */}
                    <div className="absolute -bottom-1 -right-1">
                      {isCompleted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 fill-[#1c1917]" />
                      ) : isCurrent ? (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626] border border-white block animate-pulse" />
                      ) : (
                        <Lock className="w-3 h-3 text-stone-400" />
                      )}
                    </div>
                  </div>

                  {/* Link Label & Milestone */}
                  <div className="text-center w-full mt-1">
                    <div
                      className={`text-[11px] font-mono font-bold tracking-tight uppercase ${
                        isCompleted
                          ? 'text-[#fde047]'
                          : isCurrent
                          ? 'text-[#dc2626]'
                          : 'text-stone-500'
                      }`}
                    >
                      LINK #{m.index}
                    </div>
                    <div className="text-[10px] font-mono text-stone-500 font-bold">
                      {m.casesRequired} CASES
                    </div>
                  </div>

                  {/* Forging Pips for Active Link */}
                  {isCurrent && (
                    <div className="w-full mt-2 pt-1.5 border-t border-[#dc2626]/20">
                      <div className="flex items-center justify-between gap-1">
                        {[1, 2, 3, 4, 5].map((pip) => {
                          const isFilled = pip <= currentLinkProgress;
                          return (
                            <div
                              key={pip}
                              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                                isFilled
                                  ? 'bg-[#dc2626] shadow-[0_0_4px_#dc2626]'
                                  : 'bg-[#d6cbb8]'
                              }`}
                              title={`Case ${completedLinks * 5 + pip}: ${
                                isFilled ? 'Cleared' : 'Pending'
                              }`}
                            />
                          );
                        })}
                      </div>
                      <span className="text-[9px] font-mono text-[#b91c1c] block text-center mt-1 font-bold">
                        {currentLinkProgress}/5 FORGED
                      </span>
                    </div>
                  )}

                  {/* Completed Badge Label */}
                  {isCompleted && (
                    <div className="mt-1.5 px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-600/40 text-[9px] font-mono text-amber-300 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>FORGED</span>
                    </div>
                  )}

                  {/* Locked Label */}
                  {isLocked && (
                    <div className="mt-1 text-[9px] font-mono text-stone-400">
                      LOCKED
                    </div>
                  )}
                </div>

                {/* Connecting Interlock Chain Bar Between Nodes */}
                {idx < visibleMilestones.length - 1 && (
                  <div className="flex items-center shrink-0 px-0.5">
                    <div
                      className={`h-2 w-4 sm:w-6 rounded-full border transition-all ${
                        completedLinks > idx
                          ? 'bg-amber-500 border-amber-600 shadow-[0_0_6px_rgba(245,158,11,0.5)]'
                          : isCurrent && idx === completedLinks
                          ? 'bg-gradient-to-r from-amber-500 via-[#dc2626] to-[#d6cbb8] border-[#dc2626]'
                          : 'bg-[#d6cbb8]/70 border-[#c5b59d]'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Narrative / Context Sub-bar */}
        <div className="mt-2.5 pt-2 border-t border-[#d6cbb8]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-mono text-[#78716c]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#dc2626] animate-pulse" />
            <span>
              <strong>Active Forge:</strong> {casesUntilNextLink} more {casesUntilNextLink === 1 ? 'case' : 'cases'} to seal <strong>Link #{completedLinks + 1}</strong> at <strong>{nextMilestoneCases} cases</strong>.
            </span>
          </div>

          <div className="text-[10px] text-[#a8a29e]">
            {completedLinks > 0 ? (
              <span className="text-[#3e2717] font-bold">
                ⛓️ Unbroken Chain Bonus Active (+{Math.min(100, completedLinks * 15)}% XP)
              </span>
            ) : (
              <span>Solve 5 consecutive cases to forge Link #1</span>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Details Accordion */}
      {isDetailsOpen && (
        <div className="p-3 sm:p-4 bg-[#141418] border-t-2 border-[#dc2626] text-xs animate-fadeIn font-typewriter text-white">
          <div className="flex items-center justify-between mb-2 pb-1 border-b border-[#dc2626]/40">
            <span className="font-headline font-bold uppercase text-white tracking-wider text-[11px]">
              Chain of Custody Dossier & Milestone Commendations
            </span>
            <span className="text-[10px] font-mono text-white/80">
              Every 5 solves = 1 Permanent Metal Link
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {CHAIN_MILESTONES.map((m) => {
              const isLocked = caseStreak < m.casesRequired;
              const isDone = caseStreak >= m.casesRequired;
              return (
                <div
                  key={m.index}
                  className={`p-2.5 rounded-xl border flex items-start gap-2.5 ${
                    isDone
                      ? 'bg-[#0e0e11] border-amber-500 shadow-xs'
                      : 'bg-[#0e0e11]/80 border-dashed border-[#2a2a35] opacity-75'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                      isDone
                        ? 'bg-amber-950 border-amber-400 text-amber-300 font-bold'
                        : 'bg-[#1c1917] border-[#2a2a35] text-stone-500'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Lock className="w-3.5 h-3.5" />}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-headline font-bold text-xs text-white truncate">
                        Link #{m.index}: {m.title}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-[#dc2626] font-bold">
                      {m.casesRequired} Consecutive Cases
                    </div>
                    <div className="text-[10px] text-white/70 font-mono mt-0.5">
                      {m.perk}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 p-2 rounded-lg bg-[#7c070e]/40 border border-[#dc2626] flex items-center gap-2 text-[10px] text-white font-mono">
            <AlertCircle className="w-3.5 h-3.5 text-[#dc2626] shrink-0" />
            <span>
              <strong>Detective Protocol:</strong> Case streaks reset to 0 if a case is manually restarted or if time expires in "Suspect on the Run" Manhunt mode.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
