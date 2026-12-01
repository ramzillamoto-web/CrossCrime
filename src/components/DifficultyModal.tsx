import React from 'react';
import { Shield, Sparkles, Compass, EyeOff, Check, X, Flame, Search } from 'lucide-react';
import { DifficultyLevel } from '../types/game';
import { soundFx } from '../utils/audio';
import { getCaseSummary } from '../utils/caseProgress';

interface DifficultyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDifficulty: DifficultyLevel;
  onSelectDifficulty: (difficulty: DifficultyLevel) => void;
  currentTheme?: string;
}

export const DifficultyModal: React.FC<DifficultyModalProps> = ({
  isOpen,
  onClose,
  currentDifficulty,
  onSelectDifficulty,
  currentTheme = 'noir',
}) => {
  if (!isOpen) return null;

  const normalizedCurrent: DifficultyLevel =
    currentDifficulty === 'medium' ? 'normal' : currentDifficulty;

  const handleSelect = (diff: DifficultyLevel) => {
    soundFx.playClick();
    onSelectDifficulty(diff);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#0e0e11] text-white rounded-3xl border-3 sm:border-4 border-[#dc2626] shadow-2xl p-5 sm:p-7 flex flex-col gap-4 sm:gap-5 my-auto max-h-[95vh] overflow-y-auto">
        {/* Close Button (>=44x44px) */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-white hover:bg-[#141418] active:scale-95 transition-all"
          title="Close"
          aria-label="Close difficulty modal"
        >
          <X className="w-5 h-5 text-[#dc2626]" />
        </button>

        {/* Header */}
        <div>
          <span className="stamp-box text-[9px] sm:text-[10px] py-0.5 px-2 mb-1.5 block w-fit">
            CASE CLEARANCE PROTOCOL
          </span>
          <h3 className="text-xl sm:text-3xl font-black text-white font-headline tracking-wide">
            Select Investigation Difficulty
          </h3>
          <p className="text-xs sm:text-sm text-white/80 font-typewriter mt-0.5">
            Choose your forensic clearance level. You can re-adjust this anytime during gameplay.
          </p>
        </div>

        {/* 3 Difficulty Cards */}
        <div className="flex flex-col gap-2.5">
          {/* Card 1: EASY */}
          <div
            onClick={() => handleSelect('easy')}
            className={`min-h-[48px] p-3 sm:p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 relative flex flex-col gap-1.5 active:scale-[0.99] ${
              normalizedCurrent === 'easy'
                ? 'bg-[#141418] border-2 border-emerald-500 shadow-md ring-2 ring-emerald-500/30'
                : 'bg-[#141418] hover:bg-[#1e1e26] border-[#2a2a35] hover:border-[#dc2626]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black font-headline tracking-wider px-2 py-0.5 rounded-md bg-emerald-950 text-emerald-300 border border-emerald-700">
                  EASY // 10×10 GRID
                </span>
                <span className="text-[11px] font-mono text-white/80 font-bold">11 Clues</span>
                {(() => {
                  const s = getCaseSummary(currentTheme, 'easy');
                  if (s.isCompleted) {
                    return (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500 font-bold">
                        ✓ SOLVED
                      </span>
                    );
                  }
                  if (s.foundCount > 0) {
                    return (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#7c070e] text-white border border-[#dc2626] font-bold">
                        {s.foundCount}/{s.totalCount} SAVED
                      </span>
                    );
                  }
                  return null;
                })()}
              </div>
              {normalizedCurrent === 'easy' && (
                <div className="flex items-center gap-1 text-xs font-bold text-emerald-400 font-mono">
                  <Check className="w-4 h-4" />
                  <span>ACTIVE</span>
                </div>
              )}
            </div>

            <div className="text-xs font-typewriter text-white font-bold">
              Rookie Detective Clearance
            </div>

            {/* Features Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] font-typewriter text-white/80 pt-1 border-t border-[#dc2626]/30">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Smart Hints: ENABLED</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span>Direction Guide Arrows: ON</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span>Field Kit (UV, Dust, Loupe): ON</span>
              </div>
              <div className="flex items-center gap-1.5 text-white/60">
                <span>Full Clue Dossier: All Visible</span>
              </div>
            </div>
          </div>

          {/* Card 2: NORMAL */}
          <div
            onClick={() => handleSelect('normal')}
            className={`min-h-[48px] p-3 sm:p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 relative flex flex-col gap-1.5 active:scale-[0.99] ${
              normalizedCurrent === 'normal'
                ? 'bg-[#7c070e] border-2 border-[#ff0000] shadow-md ring-2 ring-red-500/40 text-white'
                : 'bg-[#141418] hover:bg-[#1e1e26] border-[#2a2a35] hover:border-[#dc2626]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black font-headline tracking-wider px-2 py-0.5 rounded-md bg-[#50050a] text-white border border-[#dc2626]">
                  NORMAL // 14×14 GRID
                </span>
                <span className="text-[11px] font-mono text-white/80 font-bold">18 Clues</span>
                {(() => {
                  const s = getCaseSummary(currentTheme, 'normal');
                  if (s.isCompleted) {
                    return (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500 font-bold">
                        ✓ SOLVED
                      </span>
                    );
                  }
                  if (s.foundCount > 0) {
                    return (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#50050a] text-white border border-[#dc2626] font-bold">
                        {s.foundCount}/{s.totalCount} SAVED
                      </span>
                    );
                  }
                  return null;
                })()}
              </div>
              {normalizedCurrent === 'normal' && (
                <div className="flex items-center gap-1 text-xs font-bold text-white font-mono">
                  <Check className="w-4 h-4" />
                  <span>ACTIVE</span>
                </div>
              )}
            </div>

            <div className="text-xs font-typewriter text-white font-bold">
              Lead Investigator Clearance
            </div>

            {/* Features Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] font-typewriter text-white/80 pt-1 border-t border-[#dc2626]/30">
              <div className="flex items-center gap-1.5 text-white/90">
                <span className="text-[#dc2626] font-black">✕</span>
                <span>Field Kit (UV, Dust, Loupe): OFF</span>
              </div>
              <div className="flex items-center gap-1.5 text-white/60">
                <span className="text-[#dc2626] font-black">✕</span>
                <span>Hints Restricted</span>
              </div>
              <div className="flex items-center gap-1.5 text-white/60">
                <span className="text-[#dc2626] font-black">✕</span>
                <span>No Directional Guide</span>
              </div>
              <div className="flex items-center gap-1.5 text-white font-bold">
                <Search className="w-3.5 h-3.5 shrink-0 text-[#dc2626]" />
                <span>Evidence Dossier: Full List</span>
              </div>
            </div>
          </div>

          {/* Card 3: HARD */}
          <div
            onClick={() => handleSelect('hard')}
            className={`min-h-[48px] p-3 sm:p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 relative flex flex-col gap-1.5 active:scale-[0.99] ${
              normalizedCurrent === 'hard'
                ? 'bg-[#7c070e] border-2 border-[#ff0000] shadow-md ring-2 ring-red-500/40 text-white'
                : 'bg-[#141418] hover:bg-[#1e1e26] border-[#2a2a35] hover:border-[#dc2626]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black font-headline tracking-wider px-2 py-0.5 rounded-md bg-[#50050a] text-white border border-[#dc2626]">
                  HARD // 18×18 MASTER GRID
                </span>
                <span className="text-[11px] font-mono text-white font-bold">Secret Clues</span>
                {(() => {
                  const s = getCaseSummary(currentTheme, 'hard');
                  if (s.isCompleted) {
                    return (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500 font-bold">
                        ✓ SOLVED
                      </span>
                    );
                  }
                  if (s.foundCount > 0) {
                    return (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#50050a] text-white border border-[#dc2626] font-bold">
                        {s.foundCount}/{s.totalCount} SAVED
                      </span>
                    );
                  }
                  return null;
                })()}
              </div>
              {normalizedCurrent === 'hard' && (
                <div className="flex items-center gap-1 text-xs font-bold text-white font-mono">
                  <Check className="w-4 h-4" />
                  <span>ACTIVE</span>
                </div>
              )}
            </div>

            <div className="text-xs font-typewriter text-white font-bold">
              Chief Inspector // Classified Case
            </div>

            {/* Features Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] font-typewriter text-white/80 pt-1 border-t border-[#dc2626]/30">
              <div className="flex items-center gap-1.5 text-white/90">
                <span className="text-[#dc2626] font-black">✕</span>
                <span>Field Kit (UV, Dust, Loupe): OFF</span>
              </div>
              <div className="flex items-center gap-1.5 text-white/60">
                <span className="text-[#dc2626] font-black">✕</span>
                <span>Hints Restricted</span>
              </div>
              <div className="flex items-center gap-1.5 text-white/60">
                <span className="text-[#dc2626] font-black">✕</span>
                <span>No Directional Guide</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#dc2626] font-bold">
                <EyeOff className="w-3.5 h-3.5 shrink-0" />
                <span>Classified Clues: Partial List</span>
              </div>
            </div>
          </div>
        </div>

        {/* Confirmation Button */}
        <div className="pt-2 flex items-center gap-3">
          <button
            onClick={() => handleSelect(normalizedCurrent)}
            className="w-full min-h-[48px] py-3 px-5 text-xs sm:text-sm font-bold font-typewriter text-white bg-[#7c070e] hover:bg-[#991b1b] border border-[#dc2626] active:bg-[#991b1b] rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <Shield className="w-4 h-4 text-white" />
            <span>Confirm Clearance & Open Case File</span>
          </button>
        </div>
      </div>
    </div>
  );
};
