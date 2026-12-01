import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  PlusCircle,
  Lock,
  Terminal,
  Gauge,
  Flame,
  Award,
  Zap,
  Link2,
  Menu,
  X,
  UserCheck,
  LogOut,
  Shield,
} from 'lucide-react';
import { DifficultyLevel, PlayerProfile } from '../types/game';

interface HeaderProps {
  isMuted: boolean;
  onToggleSound: () => void;
  onOpenCustomBuilder: () => void;
  isDevMode: boolean;
  onOpenDevMode: () => void;
  currentDifficulty?: DifficultyLevel;
  onOpenDifficultyModal?: () => void;
  caseStreak?: number;
  onOpenCareer?: () => void;
  isRushMode?: boolean;
  onToggleRushMode?: () => void;
  onToggleStreakProgress?: () => void;
  currentUser?: PlayerProfile | null;
  onSignOut?: () => void;
  onOpenAuthModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isMuted,
  onToggleSound,
  onOpenCustomBuilder,
  isDevMode,
  onOpenDevMode,
  currentDifficulty = 'normal',
  onOpenDifficultyModal,
  caseStreak = 0,
  onOpenCareer,
  isRushMode = false,
  onToggleRushMode,
  onToggleStreakProgress,
  currentUser,
  onSignOut,
  onOpenAuthModal,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const normDiff = currentDifficulty === 'medium' ? 'normal' : currentDifficulty;
  const diffBadgeColor =
    normDiff === 'easy'
      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700'
      : normDiff === 'hard'
      ? 'bg-red-950/80 text-red-300 border-red-700'
      : 'bg-amber-950/80 text-amber-300 border-amber-700';

  // Close mobile drawer on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 w-full flex items-center justify-between px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2.5 bg-[#0e0e11]/95 backdrop-blur-md border-b-2 border-[#dc2626] shadow-[0_4px_25px_rgba(220,38,38,0.25)] text-white">
        {/* Left: Brand Logo Wordmark */}
        <div className="flex items-center min-h-[44px] shrink-0">
          <a
            href="#"
            className="flex items-baseline gap-0.5 text-xl sm:text-2xl font-headline tracking-wider text-white hover:opacity-90 active:scale-95 transition-all select-none"
            aria-label="Crosscrime Home"
          >
            <span>CROSS</span>
            <span className="text-[#dc2626] font-black drop-shadow-[0_0_8px_rgba(220,38,38,0.6)]">CRIME</span>
          </a>
        </div>

        {/* Right Desktop: Primary Actions & Forensic Features */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          {onOpenCareer && (
            <button
              onClick={onOpenCareer}
              title="Detective Career & Daily Blotter"
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-typewriter font-bold rounded-md border border-[#dc2626] bg-[#0e0e11] hover:bg-[#7c070e] text-white transition-all whitespace-nowrap shadow-xs active:scale-95"
            >
              <Award className="w-3.5 h-3.5 text-[#dc2626]" />
              <span>CAREER</span>
            </button>
          )}

          {onToggleRushMode && (
            <button
              onClick={onToggleRushMode}
              title={isRushMode ? 'Rush Mode Active! Switch to Casual Investigation' : 'Switch to "Suspect on the Run" Timed Rush Mode'}
              className={`flex items-center gap-1 px-2 py-1.5 text-xs font-mono font-bold rounded-md border transition-all whitespace-nowrap ${
                isRushMode
                  ? 'bg-[#7c070e] text-white border-[#dc2626] shadow-xs animate-pulse'
                  : 'bg-[#0e0e11] text-white hover:bg-[#7c070e]/50 border-[#dc2626]'
              }`}
            >
              <Zap className={`w-3.5 h-3.5 ${isRushMode ? 'fill-current' : ''}`} />
              <span>{isRushMode ? 'RUSH ON' : 'RUSH'}</span>
            </button>
          )}

          {/* Case Streak Counter with Chain-Link Tracker */}
          <button
            type="button"
            onClick={onToggleStreakProgress}
            title={`Case Streak: ${caseStreak} consecutive crime case${caseStreak === 1 ? '' : 's'} solved! ${Math.floor(caseStreak / 5)} chain links forged (1 link every 5 cases). Click to inspect chain of custody progress.`}
            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md border text-xs font-mono font-bold transition-all select-none whitespace-nowrap cursor-pointer hover:scale-105 active:scale-95 ${
              caseStreak > 0
                ? 'bg-[#7c070e] text-[#fef08a] border-[#dc2626] shadow-xs ring-1 ring-[#dc2626]/50'
                : 'bg-[#0e0e11] text-white border-[#dc2626]/70 hover:bg-[#7c070e]/40'
            }`}
          >
            <Flame
              className={`w-3.5 h-3.5 shrink-0 ${
                caseStreak > 0 ? 'text-[#f59e0b] fill-[#f59e0b] animate-pulse' : 'text-neutral-400'
              }`}
            />
            <span className={`tabular-nums font-black text-sm ${caseStreak > 0 ? 'text-[#fde047]' : 'text-white'}`}>
              {caseStreak}
            </span>
            {Math.floor(caseStreak / 5) > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-amber-300 font-mono border-l border-amber-600/50 pl-1">
                <Link2 className="w-3 h-3 text-amber-400" />
                <span>{Math.floor(caseStreak / 5)}</span>
              </span>
            )}
          </button>

          {/* Difficulty Clearance Button */}
          {onOpenDifficultyModal && (
            <button
              onClick={onOpenDifficultyModal}
              title="Change Forensic Difficulty Clearance"
              className={`flex items-center gap-1 px-2 py-1.5 text-xs font-mono font-bold rounded-md border transition-all whitespace-nowrap ${diffBadgeColor}`}
            >
              <Gauge className="w-3.5 h-3.5" />
              <span className="uppercase text-xs tracking-wider">{normDiff}</span>
            </button>
          )}

          {isDevMode && (
            <button
              onClick={onOpenCustomBuilder}
              title="Create Custom Case File (Developer Mode)"
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-typewriter font-bold text-white bg-[#dc2626] hover:bg-[#b91c1c] border border-[#b91c1c] rounded-md transition-all shadow-xs whitespace-nowrap animate-fadeIn"
            >
              <PlusCircle className="w-3.5 h-3.5 text-white" />
              <span>NEW CASE</span>
              <span className="text-[9px] bg-black/30 text-white font-mono px-1 py-0.2 rounded">DEV</span>
            </button>
          )}

          <button
            onClick={onOpenDevMode}
            title={isDevMode ? "Dev Console (Clearance Active)" : "Developer Access (Password Protected)"}
            className={`flex items-center gap-1 px-2 py-1.5 text-xs font-mono font-bold rounded-md border transition-all whitespace-nowrap ${
              isDevMode
                ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border-emerald-300 shadow-2xs'
                : 'text-[#78716c] hover:text-[#1c1917] bg-[#ede4d4]/60 hover:bg-[#ede4d4] border-[#d6cbb8]'
            }`}
          >
            {isDevMode ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <Terminal className="w-3.5 h-3.5 text-emerald-700" />
                <span>DEV</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-[#a8a29e]" />
                <span className="text-[11px]">DEV</span>
              </>
            )}
          </button>

          <button
            onClick={onToggleSound}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            className="p-1.5 text-[#1c1917] bg-white border border-[#d6cbb8] hover:bg-[#fbf7f0] rounded-md transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#78716c]" /> : <Volume2 className="w-3.5 h-3.5 text-[#dc2626]" />}
          </button>

          {/* Desktop Detective Cloud Profile Badge */}
          {currentUser ? (
            <div className="flex items-center gap-1 pl-1.5 border-l border-[#d6cbb8]">
              <div
                title={`Authenticated Detective: ${currentUser.username} (${currentUser.email}) - Cloud Save Active`}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold rounded-md border border-[#b45309]/30 bg-[#fef3c7] text-[#78350f] shadow-2xs whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="max-w-[110px] truncate uppercase">DET. {currentUser.username}</span>
              </div>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Sign Out of Detective Bureau"
                  className="p-1.5 text-[#78716c] hover:text-[#dc2626] bg-white border border-[#d6cbb8] hover:bg-[#fee2e2]/60 rounded-md transition-colors"
                  aria-label="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            onOpenAuthModal && (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-typewriter font-bold text-white bg-[#dc2626] hover:bg-[#b91c1c] rounded-md transition-all whitespace-nowrap shadow-xs"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>REGISTER</span>
              </button>
            )
          )}
        </div>

        {/* Right Mobile: Compact single-row with min 44x44px touch targets */}
        <div className="flex md:hidden items-center gap-1 shrink-0">
          {/* Mobile Rush Mode Toggle Button (>=44x44px) */}
          {onToggleRushMode && (
            <button
              onClick={onToggleRushMode}
              title={isRushMode ? 'Rush Mode Active!' : 'Activate Rush Mode'}
              aria-label="Toggle Rush Mode"
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border transition-all active:scale-95 ${
                isRushMode
                  ? 'bg-[#7c070e] text-white border-[#dc2626] shadow-xs animate-pulse'
                  : 'bg-[#0e0e11] text-[#dc2626] border-[#dc2626] active:bg-[#7c070e]'
              }`}
            >
              <Zap className={`w-5 h-5 ${isRushMode ? 'fill-current text-white' : 'text-[#dc2626]'}`} />
            </button>
          )}

          {/* Mobile Case Streak Button (>=44x44px) */}
          <button
            type="button"
            onClick={onToggleStreakProgress}
            title={`Case Streak: ${caseStreak} solved`}
            aria-label={`Case streak: ${caseStreak}`}
            className={`min-w-[44px] min-h-[44px] px-2 flex items-center justify-center gap-1 rounded-xl border text-xs font-mono font-bold transition-all active:scale-95 select-none ${
              caseStreak > 0
                ? 'bg-[#7c070e] text-[#fef08a] border-[#dc2626] shadow-xs ring-1 ring-[#dc2626]/50'
                : 'bg-[#0e0e11] text-white border-[#dc2626] active:bg-[#7c070e]'
            }`}
          >
            <Flame
              className={`w-4 h-4 shrink-0 ${
                caseStreak > 0 ? 'text-[#f59e0b] fill-[#f59e0b] animate-pulse' : 'text-neutral-400'
              }`}
            />
            <span className={`tabular-nums font-black text-xs ${caseStreak > 0 ? 'text-[#fde047]' : 'text-white'}`}>
              {caseStreak}
            </span>
          </button>

          {/* Mobile Menu Toggle Button (>=44x44px) */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Evidence Menu'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#dc2626] bg-[#0e0e11] text-white hover:bg-[#7c070e] active:scale-95 transition-all shadow-2xs"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5 text-[#dc2626]" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/85 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Menu Drawer Content */}
          <div
            ref={menuRef}
            className="relative w-full max-h-[85dvh] overflow-y-auto bg-[#0e0e11] text-white rounded-t-3xl border-t-4 border-[#dc2626] shadow-2xl p-4 flex flex-col gap-3 pb-safe animate-fadeIn"
          >
            {/* Header / Close Row */}
            <div className="flex items-center justify-between border-b border-[#dc2626]/40 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="stamp-box text-[9px] py-0.5 px-2 font-bold">CASE EVIDENCE MENU</span>
                <span className="text-xs font-mono text-neutral-300 font-bold">DOSSIER TOOLS</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#141418] text-white hover:bg-[#7c070e] active:scale-95 border border-[#dc2626]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5 text-[#dc2626]" />
              </button>
            </div>

            {/* Mobile Detective Account Dossier Card */}
            {currentUser ? (
              <div className="p-3 rounded-xl bg-[#fef3c7]/80 border border-[#b45309]/30 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#1c1917] text-[#f59e0b] flex items-center justify-center shrink-0 border border-[#f59e0b]/50">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#b45309] font-bold">
                        Enrolled Detective
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <div className="text-sm font-bold text-[#1c1917] truncate font-typewriter uppercase">
                      DET. {currentUser.username}
                    </div>
                    <div className="text-[11px] text-[#78716c] truncate font-mono">
                      {currentUser.email}
                    </div>
                  </div>
                </div>
                {onSignOut && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onSignOut();
                    }}
                    title="Sign Out of Detective Bureau"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white border border-[#d6cbb8] text-[#dc2626] hover:bg-[#fee2e2] active:scale-95 transition-all shrink-0 ml-2"
                    aria-label="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              onOpenAuthModal && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAuthModal();
                  }}
                  className="min-h-[48px] w-full px-3.5 py-2.5 rounded-xl border border-[#b91c1c] bg-[#dc2626] active:bg-[#b91c1c] text-white flex items-center justify-between text-left transition-all shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <UserCheck className="w-5 h-5 text-white" />
                    <span className="text-sm font-bold font-typewriter">Register Detective Badge</span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-black/30">
                    REQUIRED
                  </span>
                </button>
              )
            )}

            {/* Menu Items Grid: All >=44px touch targets with crisp contrast */}
            <div className="grid grid-cols-1 gap-2 pt-1 font-typewriter">
              {/* Audio Toggle */}
              <button
                onClick={() => {
                  onToggleSound();
                }}
                className="min-h-[48px] w-full px-3.5 py-2.5 rounded-xl border border-[#d6cbb8] bg-[#ede4d4]/60 active:bg-[#ede4d4] flex items-center justify-between text-left transition-all"
              >
                <div className="flex items-center gap-3">
                  {isMuted ? (
                    <VolumeX className="w-5 h-5 text-[#78716c]" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-[#dc2626]" />
                  )}
                  <span className="text-sm font-bold text-[#1c1917]">Audio & Crime FX</span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-white border border-[#d6cbb8]">
                  {isMuted ? 'MUTED' : 'ACTIVE'}
                </span>
              </button>

              {/* Career Blotter */}
              {onOpenCareer && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenCareer();
                  }}
                  className="min-h-[48px] w-full px-3.5 py-2.5 rounded-xl border border-[#d6cbb8] bg-white active:bg-[#ede4d4] text-[#1c1917] flex items-center justify-between text-left transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-[#dc2626]" />
                    <span className="text-sm font-bold">Detective Career & Daily Blotter</span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#ede4d4] text-[#1c1917]">
                    STATS
                  </span>
                </button>
              )}

              {/* Difficulty Clearance */}
              {onOpenDifficultyModal && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenDifficultyModal();
                  }}
                  className={`min-h-[48px] w-full px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-left transition-all ${diffBadgeColor}`}
                >
                  <div className="flex items-center gap-3">
                    <Gauge className="w-5 h-5" />
                    <span className="text-sm font-bold">Case Difficulty Clearance</span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-white/70 uppercase">
                    {normDiff}
                  </span>
                </button>
              )}

              {/* Dev Mode Console */}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenDevMode();
                }}
                className={`min-h-[48px] w-full px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-left transition-all ${
                  isDevMode
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    : 'bg-[#ede4d4]/60 text-[#57534e] border-[#d6cbb8]'
                }`}
              >
                <div className="flex items-center gap-3">
                  {isDevMode ? (
                    <Terminal className="w-5 h-5 text-emerald-700" />
                  ) : (
                    <Lock className="w-5 h-5 text-[#a8a29e]" />
                  )}
                  <span className="text-sm font-bold">
                    {isDevMode ? 'Developer Console (Clearance Active)' : 'Developer Password Access'}
                  </span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-white/70">
                  {isDevMode ? 'LEVEL 5' : 'LOCKED'}
                </span>
              </button>

              {/* Custom Case File Creator (Dev Only) */}
              {isDevMode && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenCustomBuilder();
                  }}
                  className="min-h-[48px] w-full px-3.5 py-2.5 rounded-xl border border-[#b91c1c] bg-[#dc2626] active:bg-[#b91c1c] text-white flex items-center justify-between text-left transition-all shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <PlusCircle className="w-5 h-5" />
                    <span className="text-sm font-bold">Create Custom Case</span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-black/30">
                    DEV ONLY
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

