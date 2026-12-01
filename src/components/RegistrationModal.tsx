import React, { useState } from 'react';
import { Shield, Lock, Mail, User, CheckCircle2, AlertOctagon, Fingerprint, KeyRound, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { registerPlayer, loginPlayer } from '../services/firebase';
import { CareerStats, PlayerProfile } from '../types/game';
import { soundFx } from '../utils/audio';
import firebaseConfig from '../../firebase-applet-config.json';

interface RegistrationModalProps {
  isOpen: boolean;
  onSuccess: (profile: PlayerProfile) => void;
  currentLocalStreak?: number;
  currentLocalStats?: CareerStats;
}

export function RegistrationModal({
  isOpen,
  onSuccess,
  currentLocalStreak = 0,
  currentLocalStats,
}: RegistrationModalProps) {
  const [isSignInMode, setIsSignInMode] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setErrorMessage('Please enter a valid detective bureau email address.');
      soundFx.playClick();
      return;
    }

    if (!isSignInMode && (trimmedUsername.length < 2 || trimmedUsername.length > 40)) {
      setErrorMessage('Callsign/Username must be between 2 and 40 characters.');
      soundFx.playClick();
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Passcode must contain at least 6 characters.');
      soundFx.playClick();
      return;
    }

    if (!isSignInMode && password !== confirmPassword) {
      setErrorMessage('Confirmation passcode does not match.');
      soundFx.playClick();
      return;
    }

    setIsLoading(true);

    try {
      if (isSignInMode) {
        soundFx.playClick();
        const profile = await loginPlayer(trimmedEmail, password);
        soundFx.playVictory();
        onSuccess(profile);
      } else {
        soundFx.playClick();
        const profile = await registerPlayer(trimmedEmail, trimmedUsername, password, {
          caseStreak: currentLocalStreak,
          careerStats: currentLocalStats,
        });
        soundFx.playVictory();
        onSuccess(profile);
      }
    } catch (err: unknown) {
      console.error('Registration/Login error:', err);
      let message = 'Verification failed. Please check your credentials and try again.';
      
      if (err instanceof Error) {
        const errStr = err.message;
        if (errStr.includes('auth/email-already-in-use')) {
          message = 'A detective file with this email already exists. Switch to "Sign In" below.';
        } else if (errStr.includes('auth/invalid-credential') || errStr.includes('auth/wrong-password') || errStr.includes('auth/user-not-found')) {
          message = 'Invalid credentials. Please verify your badge email and passcode.';
        } else if (errStr.includes('auth/weak-password')) {
          message = 'Passcode is too weak. Please use at least 6 characters.';
        } else if (errStr.includes('auth/invalid-email')) {
          message = 'The specified email address format is invalid.';
        } else if (errStr.includes('auth/operation-not-allowed')) {
          message = 'Email authentication is configuring in the bureau. Please try again in a moment or sign in.';
        } else if (errStr.includes('network-request-failed')) {
          message = 'Bureau dispatch connection timed out. Check your internet connection.';
        }
      }
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestBypass = () => {
    // Graceful offline fallback in case user wants immediate local inspection
    const guestProfile: PlayerProfile = {
      userId: 'local-guest-' + Math.random().toString(36).substring(2, 9),
      username: username.trim() || 'Det. Guest',
      email: email.trim() || 'guest@bureau.local',
      caseStreak: currentLocalStreak,
      careerStats: currentLocalStats || {
        xp: 250,
        casesSolved: 1,
        wordsSecured: 11,
        bonusWordsFound: 1,
        rushWins: 0,
        dailyStreak: 1,
        badges: {
          bloodhound: false,
          hawk_eye: false,
          golden_sleuth: false,
          rush_survivor: false,
          syndicate_hunter: false,
          daily_blotter: false,
        },
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSuccess(guestProfile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div 
        className="relative w-full max-w-md bg-[#f5efe6] text-[#1c1917] rounded-xl shadow-2xl border-2 border-[#78350f] overflow-hidden my-auto"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px #451a03',
        }}
      >
        {/* Top Bureau Dossier Tab Header */}
        <div className="bg-[#1c1917] text-[#fef3c7] px-4 py-3 border-b-2 border-[#b45309] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#f59e0b]" />
            <div>
              <div className="text-[10px] tracking-[0.25em] text-[#d97706] font-mono uppercase font-bold">
                Metro Forensics Bureau
              </div>
              <h2 className="text-base sm:text-lg font-bold font-['Lora',serif] tracking-wide leading-none text-white">
                {isSignInMode ? 'Detective Sign In' : 'New Investigator Registration'}
              </h2>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-mono bg-[#dc2626]/20 text-[#fca5a5] border border-[#dc2626]/40 px-2 py-0.5 rounded uppercase font-semibold">
              Mandatory
            </span>
          </div>
        </div>

        {/* Paper dossier texture body */}
        <div className="p-4 sm:p-6 space-y-4 font-['Courier_Prime',monospace]">
          {/* Manila Case Intro */}
          <div className="bg-[#fef3c7]/60 border border-[#d97706]/40 rounded-lg p-3 text-xs text-[#78350f] flex items-start gap-2.5">
            <Fingerprint className="w-5 h-5 text-[#b45309] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#451a03]">
                {isSignInMode
                  ? 'Access your saved career ledger & crime streaks.'
                  : 'Enroll your detective credentials before inspecting active crime scenes.'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#92400e]">
                Case streaks and forensic career stats automatically sync to the bureau cloud database.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#451a03] mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#b45309]" />
                  Detective Email
                </span>
                <span className="text-[10px] text-[#78716c] font-normal">Official address</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="detective@precinct.org"
                  className="w-full h-11 px-3 text-sm bg-white border border-[#a8a29e] rounded-md shadow-inner text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[#b45309] focus:border-transparent font-sans"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Username / Callsign Field (Registration only) */}
            {!isSignInMode && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#451a03] mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#b45309]" />
                    Detective Callsign / Name
                  </span>
                  <span className="text-[10px] text-[#78716c] font-normal">Min. 2 letters</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. Det. Marlowe"
                    className="w-full h-11 px-3 text-sm bg-white border border-[#a8a29e] rounded-md shadow-inner text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[#b45309] focus:border-transparent font-sans"
                    autoComplete="username"
                    maxLength={40}
                  />
                </div>
              </div>
            )}

            {/* Password Field */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#451a03] mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#b45309]" />
                  Passcode / Badge Key
                </span>
                <span className="text-[10px] text-[#78716c] font-normal">Min. 6 chars</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-3 pr-10 text-sm bg-white border border-[#a8a29e] rounded-md shadow-inner text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[#b45309] focus:border-transparent font-sans"
                  autoComplete={isSignInMode ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716c] hover:text-[#1c1917] p-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center rounded"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password (Registration only) */}
            {!isSignInMode && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#451a03] mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#b45309]" />
                    Confirm Passcode
                  </span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3 text-sm bg-white border border-[#a8a29e] rounded-md shadow-inner text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[#b45309] focus:border-transparent font-sans"
                    autoComplete="new-password"
                  />
                </div>
              </div>
            )}

            {/* Error Message Box */}
            {errorMessage && (
              <div className="p-3 bg-[#fef2f2] border-l-4 border-[#dc2626] rounded-r-md text-[#991b1b] text-xs flex items-start gap-2">
                <AlertOctagon className="w-4 h-4 text-[#dc2626] shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <p className="font-bold">Bureau Verification Notice:</p>
                  <p>{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Primary Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-[#dc2626] hover:bg-[#b91c1c] active:bg-[#991b1b] text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm tracking-wider uppercase border border-[#7f1d1d] disabled:opacity-50 disabled:cursor-not-allowed mt-2 min-h-[44px]"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Transmitting to Cloud Ledger...</span>
                </>
              ) : (
                <>
                  <span>{isSignInMode ? 'Authenticate & Enter' : 'Issue Badge & Begin Investigation'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle between Register & Sign In */}
          <div className="pt-2 border-t border-[#d6d3d1] flex flex-col gap-2 text-center text-xs">
            {isSignInMode ? (
              <p className="text-[#44403c]">
                First time at the bureau?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignInMode(false);
                    setErrorMessage(null);
                    soundFx.playClick();
                  }}
                  className="font-bold text-[#b45309] hover:text-[#92400e] underline ml-1 cursor-pointer min-h-[36px] inline-flex items-center"
                >
                  Register new detective badge
                </button>
              </p>
            ) : (
              <p className="text-[#44403c]">
                Already registered a badge?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignInMode(true);
                    setErrorMessage(null);
                    soundFx.playClick();
                  }}
                  className="font-bold text-[#b45309] hover:text-[#92400e] underline ml-1 cursor-pointer min-h-[36px] inline-flex items-center"
                >
                  Sign in with existing credentials
                </button>
              </p>
            )}

            {/* Fallback guest continuation if offline or temporary testing */}
            {errorMessage && (
              <button
                type="button"
                onClick={handleGuestBypass}
                className="text-[11px] text-[#78716c] hover:text-[#1c1917] underline mt-1 min-h-[36px] flex items-center justify-center"
              >
                Proceed as Temporary Detective (Local Session)
              </button>
            )}
          </div>
        </div>

        {/* Dossier Bottom Footer Stamp */}
        <div className="bg-[#e7e0d3] px-4 py-2 border-t border-[#d6d3d1] text-[11px] text-[#78716c] flex items-center justify-between font-mono">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a]" />
            Firestore Cloud Sync Active
          </span>
          <span className="font-bold text-[#44403c]">SEC-ID: {firebaseConfig.projectId.slice(0, 8)}</span>
        </div>
      </div>
    </div>
  );
}
