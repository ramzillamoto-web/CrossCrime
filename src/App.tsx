/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  JUNE_CASE_MEDIUM_PUZZLE,
  PUZZLES_BY_THEME_DIFFICULTY,
  generateCustomWordSearch,
} from './data/puzzles';
import { WordSearchPuzzle, WordSearchWord, DifficultyLevel, CareerStats, PlayerProfile } from './types/game';
import { Header } from './components/Header';
import { WordSearchBoard } from './components/WordSearchBoard';
import { WordListSidebar } from './components/WordListSidebar';
import { VictoryModal } from './components/VictoryModal';
import { CustomPuzzleModal } from './components/CustomPuzzleModal';
import { DevModeModal } from './components/DevModeModal';
import { DifficultyModal } from './components/DifficultyModal';
import { CareerBlotterModal } from './components/CareerBlotterModal';
import { CaseSolveStreakProgress } from './components/CaseSolveStreakProgress';
import { RegistrationModal } from './components/RegistrationModal';
import { LayeredThematicBackground } from './components/LayeredThematicBackground';
import { soundFx } from './utils/audio';
import { isDevClearanceActive, setDevClearanceActive } from './utils/security';
import { subscribeToAuth, subscribeToPlayerProfile, savePlayerProgress, logoutPlayer } from './services/firebase';
import {
  Timer,
  RotateCcw,
  Lightbulb,
  ShieldAlert,
  Zap,
  AlertTriangle,
  FolderKanban,
  Check,
} from 'lucide-react';

const CASE_OPTIONS: {
  id: 'noir' | 'summer' | 'tropical' | 'sweets';
  name: string;
  tagline: string;
  emoji: string;
}[] = [
  { id: 'noir', name: 'Crosscrime', tagline: 'Flagship Noir Ledger', emoji: '🩸' },
  { id: 'summer', name: 'Summer Homicide', tagline: 'Cabin Lake Murder', emoji: '☀️' },
  { id: 'tropical', name: 'Smuggler Cartel', tagline: 'Island Contraband', emoji: '🏝️' },
  { id: 'sweets', name: 'Sweet Poison', tagline: 'Cyanide Bakery Lab', emoji: '🧪' },
];

export default function App() {
  const [isMuted, setIsMuted] = useState<boolean>(() => soundFx.getMuted());

  // Word Search state - default to flagship 'noir' ("Crosscrime")
  const [currentTheme, setCurrentTheme] = useState<'noir' | 'summer' | 'tropical' | 'sweets' | 'custom'>('noir');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('normal');
  const [currentPuzzle, setCurrentPuzzle] = useState<WordSearchPuzzle>(
    PUZZLES_BY_THEME_DIFFICULTY['noir']?.['normal'] || JUNE_CASE_MEDIUM_PUZZLE
  );

  // Track words found for the current puzzle
  const [puzzleWords, setPuzzleWords] = useState<WordSearchWord[]>(() =>
    (PUZZLES_BY_THEME_DIFFICULTY['noir']?.['normal'] || JUNE_CASE_MEDIUM_PUZZLE).words.map((w) => ({ ...w }))
  );
  const [activeHintWordId, setActiveHintWordId] = useState<string | null>(null);

  // Modals & Panels
  const [isCareerOpen, setIsCareerOpen] = useState<boolean>(false);
  const [isStreakBannerVisible, setIsStreakBannerVisible] = useState<boolean>(false);

  // Rush Mode state: "Suspect on the Run"
  const [isRushMode, setIsRushMode] = useState<boolean>(false);
  const getInitialRushTime = (diff: DifficultyLevel) => {
    if (diff === 'easy') return 90;
    if (diff === 'hard') return 180;
    return 120;
  };
  const [rushSecondsLeft, setRushSecondsLeft] = useState<number>(() => getInitialRushTime('normal'));
  const [isRushFailed, setIsRushFailed] = useState<boolean>(false);
  const [timeBonusNotice, setTimeBonusNotice] = useState<string | null>(null);

  // Feature flag: set to true when ready to re-enable mandatory bureau login & registration
  const ENABLE_LOGIN_GATE = false;

  // Detective Bureau Registration & Cloud Profile state
  const [currentUser, setCurrentUser] = useState<PlayerProfile | null>(null);
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState<boolean>(false);
  const [, setIsAuthChecking] = useState<boolean>(true);

  // Career Stats state (persisted in localStorage and synced to Firestore)
  const [careerStats, setCareerStats] = useState<CareerStats>(() => {
    try {
      const saved = localStorage.getItem('crosscrime_career_stats');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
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
    };
  });

  // Case Streak counter (persisted in localStorage and synced to Firestore)
  const [caseStreak, setCaseStreak] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('crosscrime_case_streak');
      return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
    } catch {
      return 0;
    }
  });

  const saveCareerStats = (updater: (prev: CareerStats) => CareerStats) => {
    setCareerStats((prev) => {
      const updated = updater(prev);
      try {
        localStorage.setItem('crosscrime_career_stats', JSON.stringify(updated));
      } catch {
        // ignore
      }
      if (currentUser?.userId) {
        savePlayerProgress(currentUser.userId, { careerStats: updated, caseStreak }).catch((err) => {
          console.warn('Failed to sync career stats to bureau cloud:', err);
        });
      }
      return updated;
    });
  };

  const updateCaseStreak = (newStreak: number) => {
    setCaseStreak(newStreak);
    try {
      localStorage.setItem('crosscrime_case_streak', String(newStreak));
    } catch {
      // ignore
    }
    if (currentUser?.userId) {
      savePlayerProgress(currentUser.userId, { caseStreak: newStreak }).catch((err) => {
        console.warn('Failed to sync streak to bureau cloud:', err);
      });
    }
  };

  // Modals & Timer
  const [isVictoryOpen, setIsVictoryOpen] = useState<boolean>(false);
  const [isCustomBuilderOpen, setIsCustomBuilderOpen] = useState<boolean>(false);
  const [isDevMode, setIsDevMode] = useState<boolean>(() => isDevClearanceActive());
  const [isDevModalOpen, setIsDevModalOpen] = useState<boolean>(false);
  const [isDifficultyModalOpen, setIsDifficultyModalOpen] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);

  // Subscribe to Firebase Auth and Player Profile on boot
  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = subscribeToAuth((firebaseUser) => {
      if (firebaseUser) {
        unsubscribeProfile = subscribeToPlayerProfile(
          firebaseUser.uid,
          (profile) => {
            setCurrentUser(profile);
            if (typeof profile.caseStreak === 'number') {
              setCaseStreak(profile.caseStreak);
              try {
                localStorage.setItem('crosscrime_case_streak', String(profile.caseStreak));
              } catch {}
            }
            if (profile.careerStats) {
              setCareerStats(profile.careerStats);
              try {
                localStorage.setItem('crosscrime_career_stats', JSON.stringify(profile.careerStats));
              } catch {}
            }
            setIsRegistrationModalOpen(false);
            setIsAuthChecking(false);
          },
          (err) => {
            console.warn('Could not read user profile doc from Firestore, using auth fallback:', err);
            setCurrentUser((prev) => prev || {
              userId: firebaseUser.uid,
              username: firebaseUser.displayName || 'Detective',
              email: firebaseUser.email || '',
              caseStreak: 0,
              careerStats: {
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
            });
            setIsRegistrationModalOpen(false);
            setIsAuthChecking(false);
          }
        );
      } else {
        if (unsubscribeProfile) {
          unsubscribeProfile();
          unsubscribeProfile = null;
        }
        setCurrentUser(null);
        if (ENABLE_LOGIN_GATE) {
          setIsRegistrationModalOpen(true);
        }
        setIsAuthChecking(false);
      }
    });

    return () => {
      if (unsubscribeProfile) unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  const handleRegistrationSuccess = (profile: PlayerProfile) => {
    setCurrentUser(profile);
    setIsRegistrationModalOpen(false);
    if (typeof profile.caseStreak === 'number') {
      setCaseStreak(profile.caseStreak);
      try {
        localStorage.setItem('crosscrime_case_streak', String(profile.caseStreak));
      } catch {}
    }
    if (profile.careerStats) {
      setCareerStats(profile.careerStats);
      try {
        localStorage.setItem('crosscrime_career_stats', JSON.stringify(profile.careerStats));
      } catch {}
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutPlayer();
    } catch (err) {
      console.warn('Sign out warning:', err);
    }
    setCurrentUser(null);
    if (ENABLE_LOGIN_GATE) {
      setIsRegistrationModalOpen(true);
    }
  };

  const timerRef = useRef<number | null>(null);

  // Sync puzzleWords when puzzle changes
  useEffect(() => {
    setPuzzleWords(currentPuzzle.words.map((w) => ({ ...w, found: false })));
    setActiveHintWordId(null);
    setElapsedSeconds(0);
    setRushSecondsLeft(getInitialRushTime(selectedDifficulty));
    setIsRushFailed(false);
    setIsVictoryOpen(false);
    setIsTimerRunning(true);
  }, [currentPuzzle]);

  // Handle difficulty switch
  const handleDifficultyChange = (newDifficulty: DifficultyLevel) => {
    soundFx.playClick();
    setSelectedDifficulty(newDifficulty);
    setRushSecondsLeft(getInitialRushTime(newDifficulty));
    if (currentTheme !== 'custom') {
      const nextPuz = PUZZLES_BY_THEME_DIFFICULTY[currentTheme]?.[newDifficulty];
      if (nextPuz) {
        setCurrentPuzzle(nextPuz);
      }
    }
  };

  // Handle theme / case switch
  const handleThemeChange = (newTheme: 'noir' | 'summer' | 'tropical' | 'sweets') => {
    soundFx.playClick();
    setCurrentTheme(newTheme);
    const nextPuz = PUZZLES_BY_THEME_DIFFICULTY[newTheme]?.[selectedDifficulty];
    if (nextPuz) {
      setCurrentPuzzle(nextPuz);
    }
  };

  // Timer interval for standard and rush modes
  useEffect(() => {
    if (!isTimerRunning || isVictoryOpen || isRushFailed) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      if (isRushMode) {
        setRushSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsRushFailed(true);
            setIsTimerRunning(false);
            soundFx.playError();
            updateCaseStreak(0);
            return 0;
          }
          if (prev <= 15 && prev % 2 === 0) {
            soundFx.playHeartbeat();
          }
          return prev - 1;
        });
      } else {
        setElapsedSeconds((prev) => prev + 1);
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, isVictoryOpen, isRushFailed, isRushMode]);

  // Toggle Rush Mode
  const handleToggleRushMode = () => {
    soundFx.playClick();
    setIsRushMode((prev) => {
      const next = !prev;
      if (next) {
        setRushSecondsLeft(getInitialRushTime(selectedDifficulty));
        setIsRushFailed(false);
      }
      return next;
    });
  };

  // Handle word found
  const handleWordFound = (wordId: string) => {
    setPuzzleWords((prevWords) => {
      const targetWord = prevWords.find((w) => w.id === wordId);
      const isBonus = targetWord?.isBonus || false;
      const updated = prevWords.map((w) => (w.id === wordId ? { ...w, found: true } : w));
      if (activeHintWordId === wordId) {
        setActiveHintWordId(null);
      }

      // Rush Mode time bonus (+15s standard, +30s golden bonus)
      if (isRushMode) {
        const bonusSeconds = isBonus ? 30 : 15;
        setRushSecondsLeft((prev) => prev + bonusSeconds);
        soundFx.playTimeBonus();
        setTimeBonusNotice(`+${bonusSeconds}s // SUSPECT TRAIL CLOSING!`);
        setTimeout(() => setTimeBonusNotice(null), 1800);
      }

      // Update Career Stats on clue find
      saveCareerStats((prev) => ({
        ...prev,
        xp: prev.xp + (isBonus ? 50 : 25),
        wordsSecured: prev.wordsSecured + 1,
        bonusWordsFound: prev.bonusWordsFound + (isBonus ? 1 : 0),
        badges: {
          ...prev.badges,
          golden_sleuth: prev.bonusWordsFound + (isBonus ? 1 : 0) >= 3 || prev.badges.golden_sleuth,
          syndicate_hunter: prev.wordsSecured + 1 >= 50 || prev.badges.syndicate_hunter,
        },
      }));

      // Check if all words are found!
      const allFound = updated.every((w) => w.found);
      if (allFound) {
        setIsTimerRunning(false);
        updateCaseStreak(caseStreak + 1);

        saveCareerStats((prev) => ({
          ...prev,
          xp: prev.xp + (isRushMode ? 350 : 150),
          casesSolved: prev.casesSolved + 1,
          rushWins: isRushMode ? prev.rushWins + 1 : prev.rushWins,
          badges: {
            ...prev.badges,
            rush_survivor: isRushMode ? true : prev.badges.rush_survivor,
            hawk_eye: selectedDifficulty === 'hard' && !activeHintWordId ? true : prev.badges.hawk_eye,
          },
        }));

        setTimeout(() => {
          setIsVictoryOpen(true);
          soundFx.playVictory();
        }, 500);
      }

      return updated;
    });
  };

  // Launch daily blotter case
  const handleStartDailyCase = () => {
    soundFx.playClick();
    const today = new Date().toISOString().slice(0, 10);
    const dailyThemes: ('noir' | 'summer' | 'tropical' | 'sweets')[] = ['noir', 'summer', 'tropical', 'sweets'];
    const dayNum = parseInt(today.replace(/-/g, ''), 10);
    const chosenTheme = dailyThemes[dayNum % dailyThemes.length];
    handleThemeChange(chosenTheme);

    saveCareerStats((prev) => {
      const isNewDay = prev.lastDailyDate !== today;
      return {
        ...prev,
        dailyStreak: isNewDay ? prev.dailyStreak + 1 : prev.dailyStreak,
        lastDailyDate: today,
        badges: {
          ...prev.badges,
          daily_blotter: (isNewDay ? prev.dailyStreak + 1 : prev.dailyStreak) >= 3 || prev.badges.daily_blotter,
        },
      };
    });
  };

  // Toggle Sound
  const handleToggleSound = () => {
    const muted = soundFx.toggleMute();
    setIsMuted(muted);
  };

  // Reset current puzzle
  const handleResetPuzzle = () => {
    soundFx.playClick();
    updateCaseStreak(0);
    setPuzzleWords(currentPuzzle.words.map((w) => ({ ...w, found: false })));
    setActiveHintWordId(null);
    setElapsedSeconds(0);
    setRushSecondsLeft(getInitialRushTime(selectedDifficulty));
    setIsRushFailed(false);
    setIsVictoryOpen(false);
    setIsTimerRunning(true);
  };

  // Hint for a specific word
  const handleHintWord = (word: WordSearchWord) => {
    if (word.found) return;
    soundFx.playHint();
    setActiveHintWordId((prev) => (prev === word.id ? null : word.id));
  };

  // Smart Hint helper (EASY Mode)
  const handleSmartHint = () => {
    if (selectedDifficulty !== 'easy') return;
    const unfound = puzzleWords.filter((w) => !w.found);
    if (unfound.length === 0) return;
    const randomWord = unfound[Math.floor(Math.random() * unfound.length)];
    handleHintWord(randomWord);
  };

  // Handle custom puzzle creation
  const handleCreateCustomPuzzle = (title: string, words: string[], size: number, diff: DifficultyLevel) => {
    soundFx.playClick();
    const newPuzzle = generateCustomWordSearch(words, size, title, diff);
    setCurrentTheme('custom');
    setSelectedDifficulty(diff);
    setCurrentPuzzle(newPuzzle);
    setIsCustomBuilderOpen(false);
  };

  // Dev mode debug helper: solve current puzzle
  const handleSolveCurrentPuzzle = () => {
    setPuzzleWords((prev) => prev.map((w) => ({ ...w, found: true })));
    setIsTimerRunning(false);
    setTimeout(() => {
      setIsVictoryOpen(true);
    }, 300);
  };

  // Next puzzle handler
  const handleNextPuzzle = () => {
    const themeKeys: ('noir' | 'summer' | 'tropical' | 'sweets')[] = ['noir', 'summer', 'tropical', 'sweets'];
    const currentIdx = themeKeys.indexOf(currentTheme as any);
    const nextTheme = themeKeys[(currentIdx + 1) % themeKeys.length];
    handleThemeChange(nextTheme);
  };

  // Format timer
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  const activeTheme = currentPuzzle.theme || 'noir';

  return (
    <div className="relative min-h-screen flex flex-col text-white">
      {/* Moving Layered Thematic Background */}
      <LayeredThematicBackground theme={activeTheme} />

      {/* Top Bar Compliant Header */}
      <Header
        isMuted={isMuted}
        onToggleSound={handleToggleSound}
        onOpenCustomBuilder={() => setIsCustomBuilderOpen(true)}
        isDevMode={isDevMode}
        onOpenDevMode={() => setIsDevModalOpen(true)}
        currentDifficulty={selectedDifficulty}
        onOpenDifficultyModal={() => setIsDifficultyModalOpen(true)}
        caseStreak={caseStreak}
        onOpenCareer={() => setIsCareerOpen(true)}
        isRushMode={isRushMode}
        onToggleRushMode={handleToggleRushMode}
        onToggleStreakProgress={() => setIsStreakBannerVisible((prev) => !prev)}
        currentUser={ENABLE_LOGIN_GATE ? currentUser : null}
        onSignOut={ENABLE_LOGIN_GATE ? handleSignOut : undefined}
        onOpenAuthModal={ENABLE_LOGIN_GATE ? () => setIsRegistrationModalOpen(true) : undefined}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-2 sm:px-6 lg:px-8 py-2 sm:py-5 flex flex-col gap-2.5 sm:gap-4 pb-12 sm:pb-8">
        {/* Dev Mode Active Status Bar */}
        {isDevMode && (
          <div className="flex items-center justify-between px-3 py-2 bg-[#141418] text-[#d6cbb8] border border-emerald-500/50 rounded-xl text-xs font-mono shadow-md animate-fadeIn">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-emerald-400 font-bold tracking-wider">DEV CLEARANCE // LEVEL 5</span>
              <span className="hidden sm:inline text-[#78716c]">· Custom Case Builder</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setIsCustomBuilderOpen(true)}
                className="min-h-[36px] px-2.5 py-1 bg-[#7c070e] hover:bg-[#991b1b] border border-[#dc2626] text-white text-[11px] font-typewriter font-bold rounded-lg transition-colors flex items-center gap-1 active:scale-95"
              >
                <span>+ NEW CASE</span>
              </button>
              <button
                onClick={() => setIsDevModalOpen(true)}
                className="min-h-[36px] px-2 py-1 bg-[#1c1917] hover:bg-[#292524] text-emerald-400 text-[11px] font-mono rounded-lg transition-colors"
                title="Open Dev Console"
              >
                Console
              </button>
              <button
                onClick={() => {
                  soundFx.playClick();
                  setDevClearanceActive(false);
                  setIsDevMode(false);
                }}
                className="min-h-[36px] px-2 py-1 text-[11px] text-red-400 hover:text-red-300 font-typewriter transition-colors"
                title="Revoke Dev Clearance"
              >
                Lock
              </button>
            </div>
          </div>
        )}

        {/* PROMINENT GAME OPTIONS & CASES (Visible Case Archive Selector) */}
        <section className="bg-[#0e0e11]/95 border-2 border-[#dc2626] rounded-2xl shadow-xl p-2.5 sm:p-3.5 flex flex-col gap-2 sm:gap-3 font-typewriter">
          <div className="flex items-center justify-between border-b border-[#dc2626]/50 pb-1.5">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <FolderKanban className="w-4 h-4 text-[#dc2626]" />
              <span>ACTIVE CASE DOSSIER (GAME OPTIONS)</span>
            </span>
            <span className="text-[10px] font-mono text-white font-bold bg-[#7c070e] px-2 py-0.5 rounded border border-[#dc2626]">
              TAP TO SWITCH CASES
            </span>
          </div>

          {/* 4 Prominent Case Buttons with high contrast, responsive grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2.5">
            {CASE_OPTIONS.map((c) => {
              const isSelected = currentTheme === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => handleThemeChange(c.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[50px] p-2 sm:p-2.5 rounded-xl border text-left transition-all duration-150 flex items-center gap-2 active:scale-95 cursor-pointer relative select-none ${
                    isSelected
                      ? 'bg-[#7c070e] text-white border-2 border-[#dc2626] shadow-[0_0_15px_rgba(220,38,38,0.5)] ring-2 ring-red-500/40'
                      : 'bg-[#141418] text-white border-[#2a2a35] hover:bg-[#1e1e26] hover:border-[#dc2626]'
                  }`}
                >
                  <span className="text-xl sm:text-2xl shrink-0">{c.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-bold font-headline tracking-wide truncate flex items-center justify-between text-white">
                      <span>{c.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                    </div>
                    <div
                      className={`text-[9px] sm:text-[10px] truncate ${
                        isSelected ? 'text-white/90 font-semibold' : 'text-[#a8a29e]'
                      }`}
                    >
                      {c.tagline}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Forensic Difficulty Selector Tabs (Equal-width, 3 columns) */}
          <div className="pt-1 flex flex-col gap-1.5">
            <div className="w-full grid grid-cols-3 gap-1 p-1 bg-[#141418] rounded-xl border border-[#dc2626]/50 shadow-2xs">
              {(['easy', 'normal', 'hard'] as const).map((level) => {
                const isSelected = selectedDifficulty === level || (level === 'normal' && selectedDifficulty === 'medium');
                const details = {
                  easy: { label: 'EASY', badge: '10×10 · 11 Clues' },
                  normal: { label: 'NORMAL', badge: '14×14 · 18 Clues' },
                  hard: { label: 'HARD', badge: '18×18 · 25 Clues' },
                }[level];

                return (
                  <button
                    key={level}
                    onClick={() => handleDifficultyChange(level)}
                    className={`min-h-[44px] px-2 py-1.5 text-xs font-bold font-typewriter rounded-lg transition-all flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 whitespace-nowrap active:scale-95 cursor-pointer ${
                      isSelected
                        ? 'bg-[#7c070e] text-white border border-[#dc2626] shadow-xs font-black'
                        : 'text-white hover:text-white hover:bg-[#202028] active:bg-[#282834]'
                    }`}
                  >
                    <span className="leading-tight text-white">{details.label}</span>
                    <span
                      className={`text-[9px] sm:text-[10px] font-mono px-1.5 py-0.2 rounded leading-none ${
                        isSelected ? 'bg-[#50050a] text-white font-bold border border-[#dc2626]/60' : 'bg-[#22222c] text-[#d6cbb8]'
                      }`}
                    >
                      {details.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Case Briefing Row + Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-[#dc2626]/50">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="stamp-box text-[8px] sm:text-[9px] py-0.2 px-1.5 font-bold">
                  {currentPuzzle.badgeText || 'CASE DOSSIER'}
                </span>
                <h1 className="text-base sm:text-xl font-black text-white font-headline tracking-wide truncate">
                  {currentPuzzle.title}
                </h1>
              </div>
              <p className="text-[11px] sm:text-xs text-white/90 font-typewriter mt-0.5 leading-relaxed truncate">
                {currentPuzzle.subtitle}
              </p>
            </div>

            {/* Timer + Hint + Restart Row */}
            <div className="flex items-center gap-1.5 sm:gap-2 justify-between sm:justify-end shrink-0">
              {/* Timer / Rush Countdown */}
              <div
                className={`min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border shadow-2xs font-mono font-bold text-xs sm:text-sm tabular-nums transition-all ${
                  isRushMode
                    ? rushSecondsLeft <= 20
                      ? 'bg-[#7c070e] text-white border-[#ff0000] animate-pulse'
                      : 'bg-[#141418] text-white border-[#dc2626]'
                    : 'bg-[#141418] text-white border border-[#dc2626]'
                }`}
              >
                {isRushMode ? (
                  <Zap className={`w-4 h-4 ${rushSecondsLeft <= 20 ? 'text-white' : 'text-[#dc2626] fill-current'}`} />
                ) : (
                  <Timer className="w-4 h-4 text-[#dc2626]" />
                )}
                <span className="text-white">
                  {isRushMode
                    ? `RUSH ${Math.floor(rushSecondsLeft / 60)}:${(rushSecondsLeft % 60).toString().padStart(2, '0')}`
                    : timeFormatted}
                </span>
              </div>

              {/* Smart Hint: Available on EASY mode */}
              {selectedDifficulty === 'easy' && (
                <button
                  onClick={handleSmartHint}
                  title="Reveal a random clue coordinate (Easy Mode)"
                  className="min-h-[44px] px-3 py-1.5 bg-[#7c070e] hover:bg-[#991b1b] border border-[#dc2626] active:scale-95 text-white font-typewriter font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors flex items-center gap-1"
                >
                  <Lightbulb className="w-4 h-4 text-white" />
                  <span>Hint</span>
                </button>
              )}

              {/* Restart Button */}
              <button
                onClick={handleResetPuzzle}
                title="Restart Puzzle"
                aria-label="Restart Puzzle"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white hover:text-white bg-[#141418] border border-[#dc2626] hover:bg-[#7c070e] active:scale-95 rounded-xl transition-all shadow-2xs"
              >
                <RotateCcw className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </section>

        {/* Case Solve Streak Chain-Link Progress Indicator (When toggled) */}
        {isStreakBannerVisible && (
          <CaseSolveStreakProgress caseStreak={caseStreak} className="animate-fadeIn" />
        )}

        {/* Primary Gameplay Layout: Flat 2D Board & Evidence Clues Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Flat 2D Responsive Board (8 cols desktop, full width mobile) */}
          <div className="lg:col-span-8 flex justify-center w-full">
            <WordSearchBoard
              puzzle={currentPuzzle}
              words={puzzleWords}
              onWordFound={handleWordFound}
              activeHintWordId={activeHintWordId}
              difficulty={selectedDifficulty}
            />
          </div>

          {/* Word List Sidebar with Case Evidence Dossier (4 cols desktop) */}
          <div className="lg:col-span-4 w-full">
            <WordListSidebar
              title={currentPuzzle.title}
              words={puzzleWords}
              onHintWord={handleHintWord}
              activeHintWordId={activeHintWordId}
              theme={currentTheme}
              difficulty={selectedDifficulty}
            />
          </div>
        </div>
      </main>

      {/* Rush Mode Time Bonus Toast */}
      {timeBonusNotice && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-emerald-600 text-white font-mono font-bold text-xs sm:text-sm tracking-wider shadow-2xl border-2 border-emerald-400 flex items-center gap-2 animate-bounce">
          <Zap className="w-4 h-4 text-yellow-300 fill-current" />
          <span>{timeBonusNotice}</span>
        </div>
      )}

      {/* Suspect Escaped Modal (Rush mode timeout) */}
      {isRushFailed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-md bg-[#0e0e11] text-white rounded-3xl border-4 border-[#dc2626] shadow-2xl p-6 flex flex-col items-center text-center gap-4 font-typewriter">
            <div className="w-16 h-16 rounded-2xl bg-[#7c070e] border-2 border-[#dc2626] flex items-center justify-center text-white animate-pulse shadow-[0_0_20px_rgba(220,38,38,0.5)]">
              <AlertTriangle className="w-8 h-8 text-white" />
            </div>
            <div>
              <span className="stamp-box text-[10px] text-white border-[#dc2626] py-0.5 px-2 mb-1 inline-block">
                MANHUNT SUSPECT ESCAPED // CASE COLD
              </span>
              <h3 className="text-2xl font-black font-headline tracking-wide text-white">
                Perpetrator Slipped City Perimeter!
              </h3>
              <p className="text-xs text-white/80 mt-2">
                The countdown clock expired before all forensic evidence could be secured.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full pt-2">
              <button
                onClick={handleResetPuzzle}
                className="w-full py-2.5 px-4 bg-[#7c070e] hover:bg-[#991b1b] border border-[#dc2626] text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md font-mono min-h-[44px]"
              >
                <RotateCcw className="w-4 h-4 text-white" />
                <span>RETRY RUSH PURSUIT</span>
              </button>
              <button
                onClick={() => {
                  setIsRushMode(false);
                  handleResetPuzzle();
                }}
                className="w-full py-2.5 px-4 bg-[#141418] hover:bg-[#202028] border border-[#dc2626] text-white font-bold rounded-xl text-xs transition-colors min-h-[44px]"
              >
                Casual Investigation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Low Time Screen Vignette Alert */}
      {isRushMode && rushSecondsLeft <= 20 && !isVictoryOpen && !isRushFailed && (
        <div className="fixed inset-0 pointer-events-none z-40 border-8 border-[#dc2626]/60 animate-pulse shadow-[inset_0_0_60px_rgba(220,38,38,0.6)]" />
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-[#dc2626]/20 py-3 text-center text-xs text-[#a8a29e] font-typewriter">
        <span>CROSSCRIME // FORENSIC CRIME EVIDENCE MATRIX</span>
      </footer>

      {/* Career Blotter Modal */}
      <CareerBlotterModal
        isOpen={isCareerOpen}
        onClose={() => setIsCareerOpen(false)}
        stats={careerStats}
        onStartDailyCase={handleStartDailyCase}
        caseStreak={caseStreak}
        currentUser={ENABLE_LOGIN_GATE ? currentUser : null}
      />

      {/* Victory Celebration Modal */}
      <VictoryModal
        isOpen={isVictoryOpen}
        onPlayAgain={handleResetPuzzle}
        onNextPuzzle={handleNextPuzzle}
        elapsedSeconds={elapsedSeconds}
        wordCount={puzzleWords.length}
        puzzleTitle={currentPuzzle.title}
        caseStreak={caseStreak}
      />

      {/* Custom Word Search Builder Modal */}
      <CustomPuzzleModal
        isOpen={isCustomBuilderOpen}
        onClose={() => setIsCustomBuilderOpen(false)}
        onCreatePuzzle={handleCreateCustomPuzzle}
      />

      {/* Difficulty Modal (clearance selector) */}
      <DifficultyModal
        isOpen={isDifficultyModalOpen}
        onClose={() => setIsDifficultyModalOpen(false)}
        currentDifficulty={selectedDifficulty}
        onSelectDifficulty={(diff) => {
          handleDifficultyChange(diff);
          setIsDifficultyModalOpen(false);
        }}
      />

      {/* Dev Mode Modal */}
      <DevModeModal
        isOpen={isDevModalOpen}
        onClose={() => setIsDevModalOpen(false)}
        isUnlocked={isDevMode}
        onUnlockSuccess={() => {
          setIsDevMode(true);
        }}
        onLockDevMode={() => {
          setIsDevMode(false);
          setIsDevModalOpen(false);
        }}
        onOpenNewCase={() => {
          setIsCustomBuilderOpen(true);
        }}
        onSolveCurrentPuzzle={handleSolveCurrentPuzzle}
      />

      {/* Registration Modal (temporarily paused) */}
      {ENABLE_LOGIN_GATE && (
        <RegistrationModal
          isOpen={isRegistrationModalOpen}
          onSuccess={handleRegistrationSuccess}
          currentLocalStreak={caseStreak}
          currentLocalStats={careerStats}
        />
      )}
    </div>
  );
}
