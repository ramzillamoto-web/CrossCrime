import React from 'react';
import { Award, Shield, Calendar, Flame, Zap, Trophy, CheckCircle2, Lock, Star, ChevronRight, X } from 'lucide-react';
import { CareerStats, DetectiveBadge, DifficultyLevel } from '../types/game';
import { soundFx } from '../utils/audio';
import { CaseSolveStreakProgress } from './CaseSolveStreakProgress';
import { getCaseSummary } from '../utils/caseProgress';

interface CareerBlotterModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: CareerStats;
  onStartDailyCase: () => void;
  caseStreak?: number;
  onSelectCase?: (theme: 'noir' | 'summer' | 'tropical' | 'sweets', diff: DifficultyLevel) => void;
}

export const CareerBlotterModal: React.FC<CareerBlotterModalProps> = ({
  isOpen,
  onClose,
  stats,
  onStartDailyCase,
  caseStreak = 0,
  onSelectCase,
}) => {
  if (!isOpen) return null;

  // Compute Detective Rank based on XP
  const ranks = [
    { title: 'Rookie Patrolman', minXp: 0, maxXp: 250, badge: 'Badge #104' },
    { title: 'Junior Detective', minXp: 250, maxXp: 750, badge: 'Badge #209' },
    { title: 'Lead Investigator', minXp: 750, maxXp: 1500, badge: 'Badge #312' },
    { title: 'Homicide Specialist', minXp: 1500, maxXp: 3000, badge: 'Shield #401' },
    { title: 'Chief Inspector', minXp: 3000, maxXp: 99999, badge: 'Gold Star #001' },
  ];

  const currentRank = ranks.find((r) => stats.xp >= r.minXp && stats.xp < r.maxXp) || ranks[ranks.length - 1];
  const nextRank = ranks[ranks.indexOf(currentRank) + 1] || currentRank;
  const xpProgress =
    currentRank === nextRank
      ? 100
      : Math.min(100, Math.round(((stats.xp - currentRank.minXp) / (nextRank.minXp - currentRank.minXp)) * 100));

  const badgesList: DetectiveBadge[] = [
    {
      id: 'bloodhound',
      name: 'Bloodhound',
      description: 'Found 5 crime scene clues in rapid succession under 60 seconds.',
      icon: '🐾',
      unlocked: stats.badges['bloodhound'] || stats.wordsSecured >= 5,
    },
    {
      id: 'hawk_eye',
      name: 'Hawk Eye',
      description: 'Solved a Hard Mode case without using hints.',
      icon: '🦅',
      unlocked: stats.badges['hawk_eye'] || false,
    },
    {
      id: 'golden_sleuth',
      name: 'Golden Sleuth',
      description: 'Uncovered 3 Golden Bonus clues.',
      icon: '⭐',
      unlocked: stats.bonusWordsFound >= 3,
    },
    {
      id: 'rush_survivor',
      name: 'Speed Enforcement',
      description: 'Apprehended the fleeing suspect in "Suspect on the Run" Rush Mode.',
      icon: '⏱️',
      unlocked: stats.rushWins >= 1,
    },
    {
      id: 'syndicate_hunter',
      name: 'Syndicate Hunter',
      description: 'Secured at least 50 total forensic crime clues across investigations.',
      icon: '🎖️',
      unlocked: stats.wordsSecured >= 50,
    },
    {
      id: 'daily_blotter',
      name: 'Blotter Master',
      description: 'Maintained a 3-day Daily Case Blotter clearance streak.',
      icon: '🗓️',
      unlocked: stats.dailyStreak >= 3,
    },
  ];

  const todayDateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0e0e11] text-white rounded-3xl border-4 border-[#dc2626] shadow-2xl p-5 sm:p-7 flex flex-col gap-4 my-auto max-h-[95vh] overflow-y-auto font-typewriter">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#dc2626]/40 pb-3">
          <div className="flex items-center gap-3">
            <span className="p-2 sm:p-2.5 bg-[#7c070e] text-white rounded-xl shadow-xs border border-[#dc2626]">
              <Shield className="w-5 h-5" />
            </span>
            <div>
              <span className="stamp-box text-[9px] sm:text-[10px] py-0.5 px-2 mb-0.5 inline-block">
                CENTRAL POLICE COMMENDATIONS
              </span>
              <h2 className="text-xl sm:text-2xl font-black font-headline text-white tracking-wide">
                Detective Career & Daily Blotter
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-white hover:bg-[#141418] active:scale-95 transition-all"
            aria-label="Close career blotter"
          >
            <X className="w-5 h-5 text-[#dc2626]" />
          </button>
        </div>

        {/* Detective Rank Card */}
        <div className="p-4 rounded-2xl bg-[#141418] text-white border-2 border-[#dc2626]/70 shadow-md flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#7c070e] text-white flex items-center justify-center font-headline font-black text-xl shadow-xs border-2 border-[#dc2626]">
                ★
              </div>
              <div>
                <span className="text-[10px] font-mono text-white/80 uppercase tracking-widest block font-bold">
                  OFFICIAL CLEARANCE // {currentRank.badge}
                </span>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-headline font-black tracking-wide text-white">
                    {currentRank.title}
                  </h3>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-2xl font-mono font-bold text-white tabular-nums">
                {stats.xp} XP
              </span>
              <span className="text-[10px] text-white/70 block font-mono">
                {stats.casesSolved} CASES CRACKED
              </span>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div>
            <div className="flex justify-between text-[10px] font-mono text-white/80 mb-1">
              <span>PROGRESS TO {nextRank.title.toUpperCase()}</span>
              <span>{xpProgress}%</span>
            </div>
            <div className="w-full bg-[#0e0e11] h-2.5 rounded-full overflow-hidden border border-[#dc2626]/50">
              <div
                className="h-full bg-gradient-to-r from-[#dc2626] to-[#7c070e] transition-all duration-500 ease-out"
                style={{ width: `${xpProgress}%` }}
              />
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#dc2626]/30 text-center">
            <div className="bg-[#0e0e11] p-2 rounded-xl border border-[#2a2a35]">
              <span className="text-xs font-mono font-bold text-white block">
                {stats.wordsSecured}
              </span>
              <span className="text-[9px] text-white/70 uppercase">Clues Secured</span>
            </div>
            <div className="bg-[#0e0e11] p-2 rounded-xl border border-[#2a2a35]">
              <span className="text-xs font-mono font-bold text-amber-400 block">
                {stats.bonusWordsFound}
              </span>
              <span className="text-[9px] text-white/70 uppercase">Gold Bonuses</span>
            </div>
            <div className="bg-[#0e0e11] p-2 rounded-xl border border-[#2a2a35]">
              <span className="text-xs font-mono font-bold text-emerald-400 block">
                {stats.rushWins}
              </span>
              <span className="text-[9px] text-white/70 uppercase">Rush Escapes Halted</span>
            </div>
          </div>
        </div>

        {/* Case Solve Streak Chain Progress */}
        <CaseSolveStreakProgress caseStreak={caseStreak} />

        {/* Daily Crime Blotter Callout */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#141418] border-2 border-[#dc2626] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-[#7c070e] text-white rounded-xl shrink-0 shadow-2xs border border-[#dc2626]">
              <Calendar className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold text-[#dc2626] uppercase">
                  DAILY CRIME BLOTTER
                </span>
                <span className="text-[10px] font-mono text-white font-bold flex items-center gap-0.5">
                  <Flame className="w-3 h-3 fill-current text-[#dc2626]" />
                  <span>STREAK: {stats.dailyStreak} DAYS</span>
                </span>
              </div>
              <h4 className="text-sm sm:text-base font-headline font-bold text-white">
                Case of the Day // {todayDateStr}
              </h4>
              <p className="text-[11px] text-white/80 font-typewriter">
                Fresh procedurally docketed forensic case file. Solve to maintain your daily streak!
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundFx.playClick();
              onStartDailyCase();
              onClose();
            }}
            className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 bg-[#7c070e] hover:bg-[#991b1b] active:bg-[#991b1b] border border-[#dc2626] text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 flex items-center justify-center gap-1.5 active:scale-95"
          >
            <span>Launch Daily Case</span>
            <ChevronRight className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Forensic Case Files Archive & Progress (Saved for each case) */}
        <div className="flex flex-col gap-2 p-3 sm:p-4 rounded-2xl bg-[#141418] border-2 border-[#dc2626]/70 shadow-md">
          <div className="flex items-center justify-between border-b border-[#dc2626]/40 pb-2">
            <div>
              <span className="text-xs font-headline font-bold text-white uppercase tracking-wide block">
                Case Files Docket & Progress (12 Cases)
              </span>
              <span className="text-[10px] text-white/70 font-typewriter">
                Saved locally per case. Tap any clearance level to launch or resume investigation.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {([
              { id: 'noir', name: 'Crosscrime', emoji: '🩸' },
              { id: 'summer', name: 'Summer Homicide', emoji: '☀️' },
              { id: 'tropical', name: 'Smuggler Cartel', emoji: '🏝️' },
              { id: 'sweets', name: 'Sweet Poison', emoji: '🧪' },
            ] as const).map((caseFile) => (
              <div
                key={caseFile.id}
                className="bg-[#0e0e11] border border-[#dc2626]/40 rounded-xl p-2.5 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-headline font-bold text-xs text-white">
                    <span>{caseFile.emoji}</span>
                    <span>{caseFile.name}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {(['easy', 'normal', 'hard'] as const).map((diff) => {
                    const summary = getCaseSummary(caseFile.id, diff);
                    return (
                      <button
                        key={diff}
                        onClick={() => {
                          soundFx.playClick();
                          if (onSelectCase) {
                            onSelectCase(caseFile.id, diff);
                            onClose();
                          }
                        }}
                        className={`py-1 px-1.5 rounded-lg border text-center transition-all active:scale-95 flex flex-col items-center justify-center min-h-[40px] cursor-pointer ${
                          summary.isCompleted
                            ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 hover:bg-emerald-900/90'
                            : summary.foundCount > 0
                            ? 'bg-[#7c070e]/80 border-[#dc2626] text-white hover:bg-[#991b1b]'
                            : 'bg-[#181820] border-[#2a2a35] text-stone-400 hover:border-[#dc2626] hover:text-white'
                        }`}
                        title={`${caseFile.name} (${diff.toUpperCase()}): ${
                          summary.isCompleted
                            ? `Solved! Best: ${summary.bestTimeSeconds ? `${Math.floor(summary.bestTimeSeconds / 60)}:${(summary.bestTimeSeconds % 60).toString().padStart(2, '0')}` : 'Cleared'}`
                            : summary.foundCount > 0
                            ? `${summary.foundCount}/${summary.totalCount} Clues`
                            : 'Cold File'
                        }`}
                      >
                        <span className="text-[9px] font-bold uppercase tracking-wider block">
                          {diff}
                        </span>
                        <span className="text-[8px] font-mono font-bold block truncate max-w-full">
                          {summary.isCompleted
                            ? '✓ SOLVED'
                            : summary.foundCount > 0
                            ? `${summary.foundCount}/${summary.totalCount}`
                            : 'COLD'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Medals & Badges Gallery */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-headline font-bold text-white uppercase tracking-wide">
              Forensic Commendations & Medals
            </span>
            <span className="text-[10px] font-mono text-white/80">
              {badgesList.filter((b) => b.unlocked).length}/{badgesList.length} Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
            {badgesList.map((badge) => (
              <div
                key={badge.id}
                className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                  badge.unlocked
                    ? 'bg-[#141418] border-[#dc2626] text-white shadow-xs'
                    : 'bg-[#0e0e11] border-dashed border-[#2a2a35] opacity-60 text-stone-500'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 border ${
                    badge.unlocked
                      ? 'bg-[#7c070e] border-[#dc2626] text-white shadow-2xs'
                      : 'bg-[#141418] border-[#2a2a35] text-stone-500'
                  }`}
                >
                  {badge.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-headline font-bold text-xs text-white truncate">
                      {badge.name}
                    </span>
                    {badge.unlocked ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 text-stone-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-[10px] text-white/70 font-typewriter line-clamp-2">
                    {badge.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-1 pt-2 border-t-2 border-[#dc2626]/30 flex items-center justify-between text-xs text-white/70">
          <span>RECORD ID: #CC-HQ-2026</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#7c070e] hover:bg-[#991b1b] border border-[#dc2626] text-white font-bold rounded-xl transition-colors text-xs"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
