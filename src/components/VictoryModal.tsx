import React, { useEffect } from 'react';
import trophyImg from '../assets/images/crossword_trophy_3d_1790296264368.jpg';
import caseDossierImg from '../assets/images/case_evidence_dossier_3d_1790388582122.jpg';
import confetti from 'canvas-confetti';
import { Trophy, Clock, Sparkles, RotateCcw, ArrowRight, ShieldCheck, Flame } from 'lucide-react';
import { CaseSolveStreakProgress } from './CaseSolveStreakProgress';

interface VictoryModalProps {
  isOpen: boolean;
  onPlayAgain: () => void;
  onNextPuzzle?: () => void;
  elapsedSeconds: number;
  wordCount: number;
  puzzleTitle: string;
  caseStreak?: number;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  onPlayAgain,
  onNextPuzzle,
  elapsedSeconds,
  wordCount,
  puzzleTitle,
  caseStreak = 0,
}) => {
  useEffect(() => {
    if (isOpen) {
      // Big celebratory confetti burst with blood red, noir black, gold, and manila
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#dc2626', '#b91c1c', '#1c1917', '#ede4d4', '#f59e0b'],
        });
      } catch {
        // ignore
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#0e0e11] text-white rounded-3xl border-4 border-[#dc2626] shadow-2xl p-6 sm:p-8 text-center flex flex-col items-center gap-5 transform animate-scaleUp">
        {/* Floating 3D Dossier / Trophy Image */}
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden border-4 border-[#dc2626] shadow-xl bg-[#141418] p-1">
          <img
            src={caseDossierImg}
            alt="Case Evidence Victory"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover rounded-2xl"
            onError={(e) => {
              (e.target as HTMLImageElement).src = trophyImg;
            }}
          />
        </div>

        <div>
          <span className="stamp-box text-[11px] mb-2 block mx-auto w-fit">
            CASE RESOLVED // EVIDENCE CONFIRMED
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-headline tracking-wide mt-1">
            VERDICT REACHED!
          </h2>
          <p className="text-xs sm:text-sm text-white/80 font-typewriter mt-1">
            You successfully cleared all clues in <strong className="text-white font-bold">{puzzleTitle}</strong>
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-3 w-full py-2">
          <div className="bg-[#141418] border border-[#dc2626] rounded-2xl p-3 flex flex-col items-center">
            <Clock className="w-4 h-4 text-[#dc2626] mb-1" />
            <span className="text-xs text-white/70 font-mono uppercase">Case Duration</span>
            <span className="text-lg font-bold text-white font-mono tabular-nums">
              {timeFormatted}
            </span>
          </div>

          <div className="bg-[#141418] border border-[#dc2626] rounded-2xl p-3 flex flex-col items-center">
            <ShieldCheck className="w-4 h-4 text-[#dc2626] mb-1" />
            <span className="text-xs text-white/70 font-mono uppercase">Clues Secured</span>
            <span className="text-lg font-bold text-white font-mono tabular-nums">
              {wordCount} / {wordCount}
            </span>
          </div>
        </div>

        {/* Case Streak Chain-Link Progress Indicator (every 5 cases) */}
        <div className="w-full my-1 text-left">
          <CaseSolveStreakProgress caseStreak={caseStreak} />
        </div>

        {/* Primary CTA Buttons (>=44px) */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full mt-1">
          {onNextPuzzle && (
            <button
              onClick={onNextPuzzle}
              className="w-full min-h-[44px] py-3 px-5 text-sm font-bold font-typewriter text-white bg-[#7c070e] hover:bg-[#991b1b] active:bg-[#991b1b] border border-[#dc2626] active:scale-95 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Next Dossier</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          )}

          <button
            onClick={onPlayAgain}
            className="w-full min-h-[44px] py-3 px-5 text-sm font-bold font-typewriter text-white bg-[#141418] hover:bg-[#202028] border border-[#dc2626] active:scale-95 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4 text-white" />
            <span>Re-Examine</span>
          </button>
        </div>
      </div>
    </div>
  );
};
