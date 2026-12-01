/**
 * Persistent Case Progress Manager
 * Saves each case's investigation progress (found words, elapsed time, completion status, best time)
 * across browser sessions, reloads, and device switches.
 */

import { DifficultyLevel } from '../types/game';

export interface CaseProgress {
  caseKey: string;
  theme: string;
  difficulty: DifficultyLevel;
  puzzleId: string;
  puzzleTitle: string;
  foundWordIds: string[];
  totalWords: number;
  elapsedSeconds: number;
  isCompleted: boolean;
  completedAt?: string;
  bestTimeSeconds?: number;
  lastPlayedAt: number;
}

const STORAGE_KEY = 'crosscrime_case_dossier_progress_v2';
const ACTIVE_CASE_KEY = 'crosscrime_active_case_selection';

/**
 * Normalizes difficulty ('medium' -> 'normal') and creates a unique case key.
 */
export function normalizeDifficulty(diff: DifficultyLevel): DifficultyLevel {
  return diff === 'medium' ? 'normal' : diff;
}

export function makeCaseKey(theme: string, difficulty: DifficultyLevel, customId?: string): string {
  if (theme === 'custom' && customId) {
    return `custom_${customId}`;
  }
  return `${theme}_${normalizeDifficulty(difficulty)}`;
}

/**
 * Loads all saved case progress records from localStorage
 */
export function loadAllCasesProgress(): Record<string, CaseProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch (err) {
    console.warn('Failed to parse case progress records:', err);
    return {};
  }
}

/**
 * Retrieves progress for a specific case
 */
export function getCaseProgress(
  theme: string,
  difficulty: DifficultyLevel,
  customId?: string
): CaseProgress | null {
  const key = makeCaseKey(theme, difficulty, customId);
  const all = loadAllCasesProgress();
  return all[key] || null;
}

/**
 * Saves or updates a case progress record in localStorage
 */
export function saveCaseProgress(progress: CaseProgress): void {
  if (typeof window === 'undefined') return;
  try {
    const all = loadAllCasesProgress();
    all[progress.caseKey] = {
      ...progress,
      lastPlayedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch (err) {
    console.warn('Failed to write case progress to storage:', err);
  }
}

/**
 * Updates found words for an active case investigation
 */
export function recordWordFound(
  theme: string,
  difficulty: DifficultyLevel,
  puzzleId: string,
  puzzleTitle: string,
  totalWords: number,
  wordId: string,
  elapsedSeconds: number
): CaseProgress {
  const key = makeCaseKey(theme, difficulty, puzzleId);
  const existing = getCaseProgress(theme, difficulty, puzzleId);

  const prevFound = existing ? existing.foundWordIds : [];
  const foundWordIds = prevFound.includes(wordId) ? prevFound : [...prevFound, wordId];
  const isCompleted = foundWordIds.length >= totalWords;

  let bestTimeSeconds = existing?.bestTimeSeconds;
  if (isCompleted) {
    if (!bestTimeSeconds || elapsedSeconds < bestTimeSeconds) {
      bestTimeSeconds = elapsedSeconds;
    }
  }

  const updated: CaseProgress = {
    caseKey: key,
    theme,
    difficulty: normalizeDifficulty(difficulty),
    puzzleId,
    puzzleTitle,
    foundWordIds,
    totalWords,
    elapsedSeconds,
    isCompleted,
    completedAt: isCompleted ? existing?.completedAt || new Date().toISOString() : existing?.completedAt,
    bestTimeSeconds,
    lastPlayedAt: Date.now(),
  };

  saveCaseProgress(updated);
  return updated;
}

/**
 * Records completion of a case
 */
export function recordCaseCompleted(
  theme: string,
  difficulty: DifficultyLevel,
  puzzleId: string,
  puzzleTitle: string,
  totalWords: number,
  elapsedSeconds: number
): CaseProgress {
  const key = makeCaseKey(theme, difficulty, puzzleId);
  const existing = getCaseProgress(theme, difficulty, puzzleId);

  let bestTime = existing?.bestTimeSeconds;
  if (!bestTime || elapsedSeconds < bestTime) {
    bestTime = elapsedSeconds;
  }

  const updated: CaseProgress = {
    caseKey: key,
    theme,
    difficulty: normalizeDifficulty(difficulty),
    puzzleId,
    puzzleTitle,
    foundWordIds: existing?.foundWordIds || [],
    totalWords,
    elapsedSeconds,
    isCompleted: true,
    completedAt: new Date().toISOString(),
    bestTimeSeconds: bestTime,
    lastPlayedAt: Date.now(),
  };

  saveCaseProgress(updated);
  return updated;
}

/**
 * Periodically or on pause/leave syncs the elapsed time for the case
 */
export function updateCaseElapsedTime(
  theme: string,
  difficulty: DifficultyLevel,
  elapsedSeconds: number,
  customId?: string
): void {
  const key = makeCaseKey(theme, difficulty, customId);
  const existing = getCaseProgress(theme, difficulty, customId);
  if (!existing) return;

  saveCaseProgress({
    ...existing,
    elapsedSeconds,
    lastPlayedAt: Date.now(),
  });
}

/**
 * Resets progress for a specific case (to replay fresh)
 */
export function resetSingleCaseProgress(
  theme: string,
  difficulty: DifficultyLevel,
  customId?: string
): void {
  if (typeof window === 'undefined') return;
  const key = makeCaseKey(theme, difficulty, customId);
  try {
    const all = loadAllCasesProgress();
    delete all[key];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch (err) {
    console.warn('Failed to delete case progress from storage:', err);
  }
}

/**
 * Saves currently active case and difficulty selection
 */
export function saveActiveCaseSelection(
  theme: 'noir' | 'summer' | 'tropical' | 'sweets' | 'custom',
  difficulty: DifficultyLevel
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      ACTIVE_CASE_KEY,
      JSON.stringify({
        theme,
        difficulty: normalizeDifficulty(difficulty),
      })
    );
  } catch {
    // ignore
  }
}

/**
 * Loads last active case selection if available
 */
export function loadActiveCaseSelection(): {
  theme: 'noir' | 'summer' | 'tropical' | 'sweets' | 'custom';
  difficulty: DifficultyLevel;
} | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ACTIVE_CASE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Gets a quick summary of progress for a given case & difficulty
 */
export function getCaseSummary(
  theme: string,
  difficulty: DifficultyLevel,
  customId?: string
): { foundCount: number; totalCount: number; isCompleted: boolean; percent: number; bestTimeSeconds?: number } {
  const progress = getCaseProgress(theme, difficulty, customId);
  if (!progress) {
    return { foundCount: 0, totalCount: 0, isCompleted: false, percent: 0 };
  }
  const total = progress.totalWords || 1;
  const found = progress.foundWordIds.length;
  const percent = Math.min(100, Math.round((found / total) * 100));
  return {
    foundCount: found,
    totalCount: total,
    isCompleted: progress.isCompleted,
    percent,
    bestTimeSeconds: progress.bestTimeSeconds,
  };
}

/**
 * Calculates aggregate stats across all saved cases
 */
export function getAggregateCaseStats(): {
  totalCasesSolved: number;
  totalWordsSecured: number;
} {
  const all = loadAllCasesProgress();
  let totalCasesSolved = 0;
  let totalWordsSecured = 0;

  for (const key of Object.keys(all)) {
    const rec = all[key];
    if (rec.isCompleted) {
      totalCasesSolved += 1;
    }
    totalWordsSecured += rec.foundWordIds ? rec.foundWordIds.length : 0;
  }

  return { totalCasesSolved, totalWordsSecured };
}
