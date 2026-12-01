import React, { useState } from 'react';
import {
  Check,
  HelpCircle,
  Eye,
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  ArrowLeft,
  ArrowDownRight,
  ArrowDownLeft,
  ArrowUpLeft,
  ShieldAlert,
  Lock,
  EyeOff,
  Compass,
  Sparkles,
  Pin,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { WordSearchWord, DifficultyLevel } from '../types/game';
import caseDossierImg from '../assets/images/case_evidence_dossier_3d_1790388582122.jpg';

interface WordListSidebarProps {
  title: string;
  words: WordSearchWord[];
  onHintWord: (word: WordSearchWord) => void;
  activeHintWordId: string | null;
  theme?: string;
  difficulty?: DifficultyLevel;
}

export const WordListSidebar: React.FC<WordListSidebarProps> = ({
  words,
  onHintWord,
  activeHintWordId,
  theme = 'noir',
  difficulty = 'normal',
}) => {
  const [isMobileOpen, setIsMobileOpen] = useState(true);
  const isEasy = difficulty === 'easy';
  const isHard = difficulty === 'hard';
  const isNormal = difficulty === 'normal' || difficulty === 'medium';
  const foundCount = words.filter((w) => w.found).length;
  const progressPercent = Math.round((foundCount / words.length) * 100) || 0;

  // In Hard mode: only the first half of clues are in the dossier; the rest are unlisted until found!
  const listedCount = isHard ? Math.ceil(words.length / 2) : words.length;
  const unlistedCount = words.length - listedCount;

  // Helper to render orientation arrow (ONLY in Easy mode)
  const getDirectionInfo = (dr: number, dc: number) => {
    if (dr === 0 && dc === 1) return { label: 'Horizontal →', icon: <ArrowRight className="w-3.5 h-3.5" /> };
    if (dr === 0 && dc === -1) return { label: 'Reverse Horizontal ←', icon: <ArrowLeft className="w-3.5 h-3.5" /> };
    if (dr === 1 && dc === 0) return { label: 'Vertical Down ↓', icon: <ArrowDown className="w-3.5 h-3.5" /> };
    if (dr === -1 && dc === 0) return { label: 'Reverse Vertical ↑', icon: <ArrowDown className="w-3.5 h-3.5 rotate-180" /> };
    if (dr === 1 && dc === 1) return { label: 'Diagonal ↘', icon: <ArrowDownRight className="w-3.5 h-3.5" /> };
    if (dr === -1 && dc === 1) return { label: 'Diagonal ↗', icon: <ArrowUpRight className="w-3.5 h-3.5" /> };
    if (dr === 1 && dc === -1) return { label: 'Diagonal ↙', icon: <ArrowDownLeft className="w-3.5 h-3.5" /> };
    if (dr === -1 && dc === -1) return { label: 'Diagonal ↖', icon: <ArrowUpLeft className="w-3.5 h-3.5" /> };
    return { label: 'Any direction', icon: <ArrowRight className="w-3.5 h-3.5" /> };
  };

  return (
    <div className="bg-[#0e0e11]/95 backdrop-blur-md rounded-2xl sm:rounded-3xl border-2 border-[#dc2626] shadow-2xl p-3 sm:p-5 flex flex-col gap-2.5 sm:gap-4 text-white">
      {/* Title & Progress Header */}
      <div className="flex items-start justify-between border-b-2 border-[#dc2626]/50 pb-2 sm:pb-3">
        <div>
          <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5">
            <span className="stamp-box text-[9px] sm:text-[10px] py-0.2 sm:py-0.5 px-1.5 sm:px-2">
              {isHard ? 'CLASSIFIED DOSSIER' : isNormal ? 'EVIDENCE DOSSIER' : 'ROOKIE DOSSIER'}
            </span>
            <span
              className={`text-[9px] font-mono px-1.5 py-0.2 sm:py-0.5 rounded font-bold uppercase ${
                isEasy
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700'
                  : isHard
                  ? 'bg-[#50050a] text-white border border-[#dc2626]'
                  : 'bg-[#7c070e] text-white border border-[#dc2626]'
              }`}
            >
              {isEasy ? 'EASY' : isHard ? 'HARD' : 'NORMAL'}
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold font-headline tracking-wider text-white">
            EVIDENCE CLUES
          </h3>
          <p className="text-[11px] sm:text-xs text-white/80 font-typewriter font-medium mt-0.5">
            {isEasy
              ? 'Rookie Clearance · Clue directions active'
              : isHard
              ? `Classified · Only ${listedCount} of ${words.length} clues listed`
              : 'Lead Investigator · Secure all clues'}
          </p>
        </div>

        {/* Progress indicator with blood-red text and mobile accordion toggle */}
        <div className="flex flex-col items-end shrink-0">
          <span className="text-xl sm:text-2xl font-bold text-[#dc2626] font-mono tabular-nums">
            {foundCount}/{words.length}
          </span>
          <span className="text-[10px] sm:text-xs text-white/90 font-mono font-bold">
            {progressPercent}% SECURED
          </span>
          <button
            type="button"
            onClick={() => setIsMobileOpen((prev) => !prev)}
            className="mt-1 flex lg:hidden items-center gap-1 text-[11px] font-mono font-bold text-white px-2 py-1 rounded-md bg-[#141418] border border-[#dc2626] min-h-[36px] active:scale-95"
            aria-expanded={isMobileOpen}
          >
            <span>{isMobileOpen ? 'COLLAPSE' : 'EXPAND'}</span>
            {isMobileOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5 text-white" />}
          </button>
        </div>
      </div>

      {/* Blood-Red Forensic Progress Bar (Always Visible) */}
      <div className="w-full bg-[#141418] h-2 sm:h-2.5 rounded-full overflow-hidden border border-[#dc2626]/60">
        <div
          className="h-full bg-gradient-to-r from-[#dc2626] to-[#7c070e] transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Hard Mode Classified Inquest Banner */}
      {isHard && isMobileOpen && (
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono font-bold text-white bg-[#141418] px-2.5 py-1.5 rounded-xl border border-[#dc2626]">
          <span className="flex items-center gap-1">
            <EyeOff className="w-3.5 h-3.5 text-[#dc2626]" />
            <span>PARTIAL CLUES LISTED ({listedCount})</span>
          </span>
          <span className="text-[#dc2626]">{unlistedCount} UNLISTED SECRET CLUES</span>
        </div>
      )}

      {/* Word Grid / Evidence Entries */}
      <div className={`${isMobileOpen ? 'grid' : 'hidden lg:grid'} grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 sm:gap-2 max-h-[340px] sm:max-h-[520px] lg:max-h-[600px] overflow-y-auto pr-1`}>
        {words.map((w, idx) => {
          const isHinted = activeHintWordId === w.id;
          const dir = getDirectionInfo(w.dr, w.dc);

          // Hard mode rule: "hard doesn't have all clues"
          // Clues in the second half are omitted / classified until uncovered on the matrix
          const isRedactedInHard = isHard && idx >= listedCount && !w.found;
          const wasDeclassified = isHard && idx >= listedCount && w.found;

          return (
            <div
              key={w.id}
              className={`group flex items-center justify-between p-2 sm:p-2.5 rounded-xl border transition-all duration-200 ${
                w.found
                  ? w.isBonus
                    ? 'bg-amber-950/80 border-amber-500/80 text-amber-200 shadow-xs ring-1 ring-amber-400/60'
                    : 'bg-[#0e0e11] border-[#dc2626]/40 text-white/50'
                  : isHinted
                  ? 'bg-[#7c070e] border-2 border-[#ff0000] shadow-[0_0_12px_rgba(220,38,38,0.7)] text-white'
                  : isRedactedInHard
                  ? 'bg-[#141418] border-[#2a2a35] text-stone-500'
                  : w.isBonus
                  ? 'bg-gradient-to-r from-amber-950/60 to-yellow-950/40 hover:bg-amber-900/40 border-amber-600/70 text-amber-200 shadow-xs'
                  : 'bg-[#141418] hover:bg-[#1e1e26] border border-[#2a2a35] hover:border-[#dc2626] text-white'
              }`}
            >
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                {/* Status Dot / Stamp Indicator */}
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 font-bold transition-transform ${
                    w.found
                      ? w.isBonus
                        ? 'scale-105 bg-gradient-to-br from-amber-400 via-yellow-300 to-amber-600 text-amber-950 shadow-xs'
                        : 'scale-105 text-white'
                      : isRedactedInHard
                      ? 'bg-[#1c1917] text-stone-500 border border-[#2a2a35]'
                      : w.isBonus
                      ? 'bg-amber-100 text-amber-700 border border-amber-300 animate-pulse'
                      : 'bg-[#1a1a22] text-[#dc2626] border border-[#2a2a35] group-hover:bg-[#7c070e] group-hover:text-white group-hover:border-[#dc2626]'
                  }`}
                  style={w.found && !w.isBonus ? { backgroundColor: w.color || '#dc2626' } : {}}
                >
                  {w.found ? (
                    w.isBonus ? (
                      <span className="text-xs">⭐</span>
                    ) : (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    )
                  ) : isRedactedInHard ? (
                    <Lock className="w-3 h-3 text-[#dc2626]" />
                  ) : w.isBonus ? (
                    <Sparkles className="w-3 h-3 text-amber-600" />
                  ) : (
                    <span className="text-[10px]">●</span>
                  )}
                </div>

                {/* Word Label */}
                <div className="truncate min-w-0">
                  {isRedactedInHard ? (
                    <div className="flex flex-col">
                      <span className="text-[10px] font-mono text-[#dc2626] font-bold flex items-center gap-1">
                        <EyeOff className="w-3 h-3 shrink-0" />
                        <span>UNLISTED SECRET EVIDENCE #{idx + 1}</span>
                      </span>
                      <span className="text-[11px] font-mono font-bold tracking-widest text-[#a8a29e] bg-[#1a1a22] px-1.5 py-0.2 rounded border border-[#2a2a35] mt-0.5 select-none inline-block">
                        ████████ [Unlisted]
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-1.5 truncate">
                        {wasDeclassified && (
                          <span className="text-[8px] sm:text-[9px] font-mono font-bold px-1 py-0.2 bg-[#dc2626] text-white rounded shrink-0">
                            ★ UNCOVERED
                          </span>
                        )}
                        {w.isBonus && (
                          <span className="text-[8px] sm:text-[9px] font-mono font-black px-1.5 py-0.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-amber-950 border border-yellow-400 rounded shadow-xs flex items-center gap-0.5 shrink-0 animate-gold-twinkle">
                            <span>⭐</span>
                            <span className="hidden sm:inline">KEY CLUE</span>
                            <span className="sm:hidden">KEY</span>
                          </span>
                        )}
                        <span
                          className={`text-xs sm:text-sm tracking-wide block truncate font-typewriter select-none ${
                            w.found
                              ? w.isBonus
                                ? 'text-amber-300 font-extrabold line-through decoration-amber-500 decoration-2'
                                : 'text-white/50 font-semibold line-through decoration-[#dc2626] decoration-2'
                              : w.isBonus
                              ? 'text-amber-200 font-black group-hover:text-amber-100 transition-colors'
                              : 'text-white font-bold group-hover:text-white transition-colors'
                          }`}
                        >
                          {w.name}
                        </span>
                      </div>

                      {/* Direction guide: ONLY visible in EASY mode */}
                      {isEasy && (
                        <span className="text-[10px] sm:text-[11px] text-[#dc2626] font-bold font-mono flex items-center gap-1 mt-0.5">
                          <Compass className="w-3 h-3 text-[#dc2626]" />
                          <span>{dir.label}</span>
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons: Hints are ONLY available in EASY mode (>=44x44px) */}
              {isEasy && !w.found && (
                <div className="flex items-center gap-1 shrink-0 ml-1 sm:ml-2">
                  <button
                    onClick={() => onHintWord(w)}
                    title={isHinted ? 'Hint active (check pulsing beacon on grid)' : 'Reveal clue location'}
                    aria-label={`Reveal hint for ${w.name}`}
                    className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-xs font-medium transition-all active:scale-95 ${
                      isHinted
                        ? 'bg-[#7c070e] text-white border border-[#dc2626] shadow-xs'
                        : 'text-white hover:text-white hover:bg-[#7c070e] active:bg-[#7c070e]'
                    }`}
                  >
                    {isHinted ? <Eye className="w-4 h-4 text-white" /> : <HelpCircle className="w-4 h-4 text-white" />}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Case Evidence Dossier Feature / 3D Asset Banner */}
      <div className="mt-1 pt-3 sm:pt-4 border-t-2 border-[#dc2626]/30">
        <div className="p-2.5 sm:p-3 bg-[#141418] rounded-2xl border border-[#dc2626] flex items-center gap-3 shadow-inner">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 border-[#dc2626]/60 shadow-xs bg-[#0e0e11] p-0.5 shrink-0 transform -rotate-2 hover:rotate-0 transition-transform duration-300">
            <img
              src={caseDossierImg}
              alt="Case Evidence Dossier"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-lg"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#dc2626] font-mono">
              <ShieldAlert className="w-3 h-3" />
              <span>
                {theme === 'summer'
                  ? 'EXHIBIT SH-404'
                  : theme === 'tropical'
                  ? 'EXHIBIT SC-808'
                  : theme === 'sweets'
                  ? 'EXHIBIT CC-101'
                  : 'EXHIBIT A-43'}
              </span>
            </div>
            <div className="text-xs font-bold text-white font-headline tracking-wide truncate">
              {theme === 'summer'
                ? 'LAKESIDE HOMICIDE LOG'
                : theme === 'tropical'
                ? 'CARTEL CONTRABAND'
                : theme === 'sweets'
                ? 'TOXICOLOGY LAB REPORT'
                : 'CONFIDENTIAL LEDGER'}
            </div>
            <div className="text-[10px] sm:text-[11px] text-white/80 font-typewriter truncate">
              {theme === 'summer'
                ? 'Cabin scene forensic evidence'
                : theme === 'tropical'
                ? 'Smuggler reef interception'
                : theme === 'sweets'
                ? 'Cyanide pastry poison analysis'
                : '43,000 names · Crosscrime Dossier'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
