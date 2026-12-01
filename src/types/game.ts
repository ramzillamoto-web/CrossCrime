export type DifficultyLevel = 'easy' | 'normal' | 'hard' | 'medium';

export interface WordSearchWord {
  id: string;
  name: string; // Display name e.g. "Banana bread"
  cleanWord: string; // Upper case without spaces e.g. "BANANABREAD"
  r: number; // Starting row
  c: number; // Starting col
  dr: number; // Delta row (-1, 0, 1)
  dc: number; // Delta col (-1, 0, 1)
  color: string; // Highlighting color e.g. "#ec4899"
  bgClass: string; // e.g. "bg-pink-400"
  borderClass: string; // e.g. "border-pink-500"
  found: boolean;
  hintLevel?: number;
  isBonus?: boolean; // Key forensic evidence or bonus word: Gold, sparkling, unique sound & animation
}

export interface WordSearchPuzzle {
  id: string;
  title: string;
  subtitle: string;
  theme: 'noir' | 'summer' | 'tropical' | 'sweets' | 'ocean' | 'custom';
  size: number;
  difficulty?: DifficultyLevel;
  densityLabel?: string;
  grid: string[][];
  words: WordSearchWord[];
  mascotImage?: string;
  badgeText?: string;
}

export interface GridCoord {
  r: number;
  c: number;
}

export interface DragSelection {
  isDragging: boolean;
  start: GridCoord | null;
  current: GridCoord | null;
  selectedCells: GridCoord[];
  currentWordText: string;
}

export interface CrosswordClue {
  number: number;
  direction: 'across' | 'down';
  clue: string;
  answer: string;
  row: number;
  col: number;
  length: number;
}

export interface CrosswordPuzzle {
  id: string;
  title: string;
  subtitle: string;
  rows: number;
  cols: number;
  solution: (string | null)[][];
  clues: {
    across: CrosswordClue[];
    down: CrosswordClue[];
  };
}

export type GameMode = 'word_search' | 'crossword';

export type ForensicTool = 'none' | 'uv_light' | 'magnifier' | 'duster';

export type TimerMode = 'relaxed' | 'rush';

export interface WiretapIntercept {
  id: string;
  triggerWord: string;
  channel: string;
  speaker: string;
  timestamp: string;
  transcript: string;
  unlocked: boolean;
}

export interface DetectiveBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface CareerStats {
  xp: number;
  casesSolved: number;
  wordsSecured: number;
  bonusWordsFound: number;
  rushWins: number;
  dailyStreak: number;
  lastDailyDate?: string;
  badges: Record<string, boolean>;
}

export interface PlayerProfile {
  userId: string;
  username: string;
  email: string;
  caseStreak: number;
  careerStats: CareerStats;
  createdAt?: string;
  updatedAt?: string;
}
