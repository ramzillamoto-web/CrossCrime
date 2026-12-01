import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert,
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  X,
  FilePlus2,
  CheckCircle2,
  AlertTriangle,
  Terminal,
  RefreshCw,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { verifyDevPassword, setDevClearanceActive } from '../utils/security';
import { soundFx } from '../utils/audio';

interface DevModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isUnlocked: boolean;
  onUnlockSuccess: () => void;
  onLockDevMode: () => void;
  onOpenNewCase: () => void;
  onSolveCurrentPuzzle?: () => void;
}

export const DevModeModal: React.FC<DevModeModalProps> = ({
  isOpen,
  onClose,
  isUnlocked,
  onUnlockSuccess,
  onLockDevMode,
  onOpenNewCase,
  onSolveCurrentPuzzle,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shakeError, setShakeError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setPassword('');
      if (!isUnlocked) {
        setTimeout(() => {
          inputRef.current?.focus();
        }, 100);
      }
    }
  }, [isOpen, isUnlocked]);

  if (!isOpen) return null;

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!password.trim() || isVerifying) return;

    setIsVerifying(true);
    setErrorMessage(null);

    try {
      const isValid = await verifyDevPassword(password.trim());
      if (isValid) {
        soundFx.playWordFound();
        setDevClearanceActive(true);
        onUnlockSuccess();
        setPassword('');
      } else {
        soundFx.playError();
        setErrorMessage('ACCESS DENIED // Invalid encryption clearance passcode.');
        setShakeError(true);
        setTimeout(() => setShakeError(false), 500);
      }
    } catch {
      soundFx.playError();
      setErrorMessage('Decryption verification error. Try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLock = () => {
    soundFx.playClick();
    setDevClearanceActive(false);
    onLockDevMode();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1917]/80 backdrop-blur-sm animate-fadeIn">
      <div
        className={`relative w-full max-w-md bg-[#181615] text-[#f5efe6] rounded-3xl border-2 ${
          isUnlocked ? 'border-emerald-500/70 shadow-[0_0_35px_rgba(16,185,129,0.25)]' : 'border-[#dc2626]/70 shadow-[0_0_35px_rgba(220,38,38,0.25)]'
        } p-6 sm:p-7 flex flex-col gap-5 ${shakeError ? 'animate-shake' : ''}`}
      >
        {/* Close Button (>=44x44px) */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#a8a29e] hover:text-white hover:bg-white/10 active:scale-95 transition-all"
          title="Close"
          aria-label="Close Dev Console"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${
              isUnlocked
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-400'
                : 'bg-red-950/80 border-red-500 text-red-400'
            }`}
          >
            {isUnlocked ? <Unlock className="w-6 h-6 animate-pulse" /> : <Lock className="w-6 h-6" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded uppercase border ${
                  isUnlocked
                    ? 'bg-emerald-900/40 text-emerald-300 border-emerald-500/40'
                    : 'bg-red-900/40 text-red-300 border-red-500/40'
                }`}
              >
                {isUnlocked ? 'CLEARANCE: GRANTED' : 'RESTRICTED CLEARANCE'}
              </span>
            </div>
            <h3 className="text-xl font-headline tracking-wider text-white mt-0.5">
              {isUnlocked ? 'Developer Case Console' : 'Dev Mode Passcode'}
            </h3>
          </div>
        </div>

        {/* Content based on unlocked state */}
        {!isUnlocked ? (
          /* Locked Form */
          <form onSubmit={handleVerify} className="flex flex-col gap-4">
            <p className="text-xs font-typewriter text-[#d6cbb8] leading-relaxed">
              The <span className="text-[#f87171] font-bold">New Case</span> creator is confidential.
              Enter your encrypted developer password to unlock case authoring tools.
            </p>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#a8a29e]">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                ref={inputRef}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter developer clearance password"
                className="w-full pl-10 pr-11 py-3 bg-[#24211e] border border-[#44403c] rounded-xl text-white font-mono text-sm placeholder-[#78716c] focus:outline-none focus:border-[#dc2626] focus:ring-1 focus:ring-[#dc2626] transition-colors"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#a8a29e] hover:text-white"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {errorMessage && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-950/60 border border-red-500/50 text-red-200 text-xs font-typewriter">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={isVerifying || !password.trim()}
                className="flex-1 py-3 px-4 bg-[#dc2626] hover:bg-[#b91c1c] disabled:opacity-50 text-white font-typewriter font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying Hash...</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4" />
                    <span>Authorize Dev Mode</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 text-xs sm:text-sm font-typewriter text-[#a8a29e] hover:text-white hover:bg-white/5 rounded-xl transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          /* Unlocked Console Options */
          <div className="flex flex-col gap-4">
            <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-xs font-typewriter text-emerald-200 flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold">Creator Clearance Active</p>
                <p className="text-[11px] text-emerald-300/80">
                  Exclusive authoring features and custom investigation dossier generation unlocked.
                </p>
              </div>
            </div>

            {/* Primary Action: NEW CASE */}
            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={() => {
                  soundFx.playClick();
                  onClose();
                  onOpenNewCase();
                }}
                className="w-full py-3.5 px-4 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-typewriter font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2.5 group"
              >
                <FilePlus2 className="w-5 h-5 text-red-200 group-hover:scale-110 transition-transform" />
                <span>LAUNCH NEW CASE CREATOR</span>
              </button>

              {onSolveCurrentPuzzle && (
                <button
                  onClick={() => {
                    soundFx.playVictory();
                    onSolveCurrentPuzzle();
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 bg-[#292524] hover:bg-[#34302d] text-[#e7e5e4] border border-[#44403c] font-typewriter font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Reveal / Solve All Current Clues (Debug)</span>
                </button>
              )}
            </div>

            {/* Lock / Revoke clearance */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between">
              <span className="text-[11px] font-mono text-[#78716c]">SESSION #007 // ACTIVE</span>
              <button
                onClick={handleLock}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-typewriter text-red-400 hover:text-red-300 hover:bg-red-950/40 border border-red-800/40 rounded-lg transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Lock Dev Mode</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
