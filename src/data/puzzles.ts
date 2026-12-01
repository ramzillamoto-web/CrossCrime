import { WordSearchPuzzle, CrosswordPuzzle, DifficultyLevel } from '../types/game';
import {
  JUNE_CASE_HARD_PUZZLE,
  SCREENSHOT_SUMMER_PUZZLE,
  TROPICAL_HARD_PUZZLE,
  SWEETS_HARD_PUZZLE
} from './hardPuzzlesData';
import {
  JUNE_CASE_EASY_PUZZLE,
  JUNE_CASE_MEDIUM_PUZZLE,
  SUMMER_EASY_PUZZLE,
  SUMMER_MEDIUM_PUZZLE,
  TROPICAL_EASY_PUZZLE,
  TROPICAL_MEDIUM_PUZZLE,
  SWEETS_EASY_PUZZLE,
  SWEETS_MEDIUM_PUZZLE
} from './easyNormalPuzzlesData';

export {
  JUNE_CASE_EASY_PUZZLE,
  JUNE_CASE_MEDIUM_PUZZLE,
  SUMMER_EASY_PUZZLE,
  SUMMER_MEDIUM_PUZZLE,
  TROPICAL_EASY_PUZZLE,
  TROPICAL_MEDIUM_PUZZLE,
  SWEETS_EASY_PUZZLE,
  SWEETS_MEDIUM_PUZZLE,
  JUNE_CASE_HARD_PUZZLE,
  SCREENSHOT_SUMMER_PUZZLE,
  TROPICAL_HARD_PUZZLE,
  SWEETS_HARD_PUZZLE
};

// Distinct crime thriller / bloody noir colors for words
export const WORD_COLORS = [
  { hex: '#dc2626', bg: 'bg-[#dc2626]', lightBg: 'bg-red-100', border: 'border-[#b91c1c]', text: 'text-red-700' }, // Blood Red
  { hex: '#1c1917', bg: 'bg-[#1c1917]', lightBg: 'bg-stone-100', border: 'border-black', text: 'text-stone-900' }, // Stark Ink Black
  { hex: '#b91c1c', bg: 'bg-[#b91c1c]', lightBg: 'bg-rose-100', border: 'border-[#991b1b]', text: 'text-rose-800' }, // Deep Crimson
  { hex: '#b45309', bg: 'bg-[#b45309]', lightBg: 'bg-amber-100', border: 'border-[#92400e]', text: 'text-amber-800' }, // Burnt Amber
  { hex: '#881337', bg: 'bg-[#881337]', lightBg: 'bg-rose-100', border: 'border-[#4c0519]', text: 'text-rose-900' }, // Burgundy Wine
  { hex: '#0e7490', bg: 'bg-[#0e7490]', lightBg: 'bg-cyan-100', border: 'border-[#155e75]', text: 'text-cyan-800' }, // Forensic Cyan
  { hex: '#047857', bg: 'bg-[#047857]', lightBg: 'bg-emerald-100', border: 'border-[#065f46]', text: 'text-emerald-800' }, // Poison Emerald
  { hex: '#c2410c', bg: 'bg-[#c2410c]', lightBg: 'bg-orange-100', border: 'border-[#9a3412]', text: 'text-orange-800' }, // Rust Crimson
  { hex: '#3730a3', bg: 'bg-[#3730a3]', lightBg: 'bg-indigo-100', border: 'border-[#312e81]', text: 'text-indigo-800' }, // Midnight Indigo
  { hex: '#e11d48', bg: 'bg-[#e11d48]', lightBg: 'bg-rose-100', border: 'border-[#be123c]', text: 'text-rose-700' }, // Scarlet
  { hex: '#431407', bg: 'bg-[#431407]', lightBg: 'bg-amber-100', border: 'border-black', text: 'text-amber-950' }, // Mahogany
  { hex: '#991b1b', bg: 'bg-[#991b1b]', lightBg: 'bg-red-100', border: 'border-[#7f1d1d]', text: 'text-red-900' } // Dried Blood
];

/**
 * =========================================================================
 * PRESET CRIME CASES & PUZZLES (Modularized data):
 * - Easy: 11 clues (12x12)
 * - Normal: 18 clues (16x16)
 * - Hard: 25 clues (20x20)
 * =========================================================================
 */

// Map of all theme and difficulty presets
export const PUZZLES_BY_THEME_DIFFICULTY: Record<string, Record<string, WordSearchPuzzle>> = {
  noir: {
    easy: JUNE_CASE_EASY_PUZZLE,
    normal: JUNE_CASE_MEDIUM_PUZZLE,
    medium: JUNE_CASE_MEDIUM_PUZZLE,
    hard: JUNE_CASE_HARD_PUZZLE
  },
  summer: {
    easy: SUMMER_EASY_PUZZLE,
    normal: SUMMER_MEDIUM_PUZZLE,
    medium: SUMMER_MEDIUM_PUZZLE,
    hard: SCREENSHOT_SUMMER_PUZZLE
  },
  tropical: {
    easy: TROPICAL_EASY_PUZZLE,
    normal: TROPICAL_MEDIUM_PUZZLE,
    medium: TROPICAL_MEDIUM_PUZZLE,
    hard: TROPICAL_HARD_PUZZLE
  },
  sweets: {
    easy: SWEETS_EASY_PUZZLE,
    normal: SWEETS_MEDIUM_PUZZLE,
    medium: SWEETS_MEDIUM_PUZZLE,
    hard: SWEETS_HARD_PUZZLE
  }
};

export const ALL_WORD_SEARCH_PUZZLES = [
  JUNE_CASE_HARD_PUZZLE,
  SCREENSHOT_SUMMER_PUZZLE,
  TROPICAL_MEDIUM_PUZZLE,
  SWEETS_MEDIUM_PUZZLE
];

/**
 * =========================================================================
 * 4. CRIME VERDICT MINI CROSSWORDS (ALL 100% CRIME INVESTIGATION)
 * =========================================================================
 */

export const JUNE_CASE_CROSSWORD: CrosswordPuzzle = {
  id: 'june-case-mini-5x5',
  title: "Crosscrime: The Confidential Verdict",
  subtitle: "5×5 confidential crime mystery grid to crack the case",
  rows: 5,
  cols: 5,
  solution: [
    ['H','E','A','R','T'],
    ['E','M','B','E','R'],
    ['A','B','U','S','E'],
    ['R','E','S','I','N'],
    ['T','R','E','N','D']
  ],
  clues: {
    across: [
      { number: 1, direction: 'across', clue: 'Emotional core or motive at the heart of the crime', answer: 'HEART', row: 0, col: 0, length: 5 },
      { number: 2, direction: 'across', clue: 'Glowing smoldering fragment from destroyed evidence', answer: 'EMBER', row: 1, col: 0, length: 5 },
      { number: 3, direction: 'across', clue: 'Unlawful misuse of power under investigation', answer: 'ABUSE', row: 2, col: 0, length: 5 },
      { number: 4, direction: 'across', clue: 'Sticky natural sealant preserving forensic fingerprints', answer: 'RESIN', row: 3, col: 0, length: 5 },
      { number: 5, direction: 'across', clue: 'Clear pattern of clues tracked across the crime ledger', answer: 'TREND', row: 4, col: 0, length: 5 }
    ],
    down: [
      { number: 1, direction: 'down', clue: 'Emotional core or motive at the heart of the crime', answer: 'HEART', row: 0, col: 0, length: 5 },
      { number: 2, direction: 'down', clue: 'Glowing smoldering fragment from destroyed evidence', answer: 'EMBER', row: 0, col: 1, length: 5 },
      { number: 3, direction: 'down', clue: 'Unlawful misuse of power under investigation', answer: 'ABUSE', row: 0, col: 2, length: 5 },
      { number: 4, direction: 'down', clue: 'Sticky natural sealant preserving forensic fingerprints', answer: 'RESIN', row: 0, col: 3, length: 5 },
      { number: 5, direction: 'down', clue: 'Clear pattern of clues tracked across the crime ledger', answer: 'TREND', row: 0, col: 4, length: 5 }
    ]
  }
};

export const SUMMER_MINI_CROSSWORD_1: CrosswordPuzzle = {
  id: 'summer-homicide-mini-5x5',
  title: 'Summer Homicide: Lakeside Verdict',
  subtitle: '5×5 forensic crime scene grid from the summer lakehouse',
  rows: 5,
  cols: 5,
  solution: [
    ['C','H','A','S','E'],
    ['H','A','V','E','N'],
    ['A','V','O','I','D'],
    ['S','E','I','Z','E'],
    ['E','N','D','E','D']
  ],
  clues: {
    across: [
      { number: 1, direction: 'across', clue: 'High-speed pursuit through the dark summer woods', answer: 'CHASE', row: 0, col: 0, length: 5 },
      { number: 2, direction: 'across', clue: 'Isolated lakehouse hideout used by the wanted suspect', answer: 'HAVEN', row: 1, col: 0, length: 5 },
      { number: 3, direction: 'across', clue: 'Skillfully evade the police dragnet and detective checkpoints', answer: 'AVOID', row: 2, col: 0, length: 5 },
      { number: 4, direction: 'across', clue: 'Confiscate murder weapons and apprehend the culprit', answer: 'SEIZE', row: 3, col: 0, length: 5 },
      { number: 5, direction: 'across', clue: 'Closed case stamped upon convicting the guilty party', answer: 'ENDED', row: 4, col: 0, length: 5 }
    ],
    down: [
      { number: 1, direction: 'down', clue: 'High-speed pursuit through the dark summer woods', answer: 'CHASE', row: 0, col: 0, length: 5 },
      { number: 2, direction: 'down', clue: 'Isolated lakehouse hideout used by the wanted suspect', answer: 'HAVEN', row: 0, col: 1, length: 5 },
      { number: 3, direction: 'down', clue: 'Skillfully evade the police dragnet and detective checkpoints', answer: 'AVOID', row: 0, col: 2, length: 5 },
      { number: 4, direction: 'down', clue: 'Confiscate murder weapons and apprehend the culprit', answer: 'SEIZE', row: 0, col: 3, length: 5 },
      { number: 5, direction: 'down', clue: 'Closed case stamped upon convicting the guilty party', answer: 'ENDED', row: 0, col: 4, length: 5 }
    ]
  }
};

export const SUMMER_MINI_CROSSWORD_2: CrosswordPuzzle = {
  id: 'cartel-mini-5x5',
  title: "Smuggler's Cove: Cartel Manhunt Verdict",
  subtitle: '5×5 international maritime syndicate verdict grid',
  rows: 5,
  cols: 5,
  solution: [
    ['U','S','E','R','S'],
    ['S','P','L','I','T'],
    ['E','L','U','D','E'],
    ['R','I','D','G','E'],
    ['S','T','E','E','L']
  ],
  clues: {
    across: [
      { number: 1, direction: 'across', clue: 'Digital syndicate network illicitly intercepting police dispatches', answer: 'USERS', row: 0, col: 0, length: 5 },
      { number: 2, direction: 'across', clue: 'Flee in separate speedboats to confuse pursuit boats', answer: 'SPLIT', row: 1, col: 0, length: 5 },
      { number: 3, direction: 'across', clue: 'Slip past the harbor coast guard patrol unspotted', answer: 'ELUDE', row: 2, col: 0, length: 5 },
      { number: 4, direction: 'across', clue: 'High coastal reef precipice where the contraband was hidden', answer: 'RIDGE', row: 3, col: 0, length: 5 },
      { number: 5, direction: 'across', clue: 'Cold metal of the handcuffs securing the syndicate kingpin', answer: 'STEEL', row: 4, col: 0, length: 5 }
    ],
    down: [
      { number: 1, direction: 'down', clue: 'Digital syndicate network illicitly intercepting police dispatches', answer: 'USERS', row: 0, col: 0, length: 5 },
      { number: 2, direction: 'down', clue: 'Flee in separate speedboats to confuse pursuit boats', answer: 'SPLIT', row: 0, col: 1, length: 5 },
      { number: 3, direction: 'down', clue: 'Slip past the harbor coast guard patrol unspotted', answer: 'ELUDE', row: 0, col: 2, length: 5 },
      { number: 4, direction: 'down', clue: 'High coastal reef precipice where the contraband was hidden', answer: 'RIDGE', row: 0, col: 3, length: 5 },
      { number: 5, direction: 'down', clue: 'Cold metal of the handcuffs securing the syndicate kingpin', answer: 'STEEL', row: 0, col: 4, length: 5 }
    ]
  }
};

export const ALL_CROSSWORD_PUZZLES = [
  JUNE_CASE_CROSSWORD,
  SUMMER_MINI_CROSSWORD_1,
  SUMMER_MINI_CROSSWORD_2
];

/**
 * Dynamic Custom Word Search Generator
 * Takes any list of user words and builds an interactive 3D board according to DifficultyLevel
 */
export function generateCustomWordSearch(
  wordList: string[],
  targetSize?: number,
  customTitle: string = 'Crosscrime: Confidential Dossier',
  difficulty: DifficultyLevel = 'medium'
): WordSearchPuzzle {
  let size: number = targetSize || 16;
  let maxWords = 18;
  let densityLabel = 'Standard Density · 18 Clues';
  let directions: number[][] = [
    [0, 1],   // E
    [0, -1],  // W
    [1, 0],   // S
    [-1, 0],  // N
    [1, 1],   // SE
    [1, -1]   // SW
  ];

  if (difficulty === 'easy') {
    size = targetSize || 12;
    maxWords = 11;
    densityLabel = 'Rookie Density · 11 Clues (Multi-Directional)';
    directions = [
      [0, 1],   // E (horizontal)
      [1, 0],   // S (vertical down)
      [-1, 0],  // N (reverse vertical up)
      [0, -1],  // W (reverse horizontal)
      [1, 1],   // SE (diagonal down-right)
      [-1, 1]   // NE (diagonal up-right)
    ];
  } else if (difficulty === 'hard') {
    size = targetSize || 20;
    maxWords = 25;
    densityLabel = 'High Density · 25 Clues (All 8 Directions)';
    directions = [
      [0, 1],   // E
      [1, 0],   // S
      [1, 1],   // SE
      [-1, 1],  // NE
      [0, -1],  // W
      [-1, 0],  // N
      [1, -1],  // SW
      [-1, -1]  // NW
    ];
  }

  const cleanList = wordList
    .map(w => w.trim())
    .filter(w => w.length >= 2 && w.length <= size)
    .slice(0, maxWords);

  const grid = Array.from({ length: size }, () => Array(size).fill(''));
  const placedWords = [];

  for (let idx = 0; idx < cleanList.length; idx++) {
    const originalName = cleanList[idx];
    const upper = originalName.toUpperCase().replace(/[^A-Z]/g, '');
    if (!upper) continue;

    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 200) {
      attempts++;
      const dir = directions[Math.floor(Math.random() * directions.length)];
      const [dr, dc] = dir;

      let minR = 0, maxR = size - 1;
      let minC = 0, maxC = size - 1;

      if (dr === 1) maxR = size - upper.length;
      if (dr === -1) minR = upper.length - 1;
      if (dc === 1) maxC = size - upper.length;
      if (dc === -1) minC = upper.length - 1;

      if (maxR < minR || maxC < minC) continue;

      const r = Math.floor(Math.random() * (maxR - minR + 1)) + minR;
      const c = Math.floor(Math.random() * (maxC - minC + 1)) + minC;

      let canPlace = true;
      for (let i = 0; i < upper.length; i++) {
        const nr = r + dr * i;
        const nc = c + dc * i;
        if (grid[nr][nc] !== '' && grid[nr][nc] !== upper[i]) {
          canPlace = false;
          break;
        }
      }

      if (canPlace) {
        for (let i = 0; i < upper.length; i++) {
          grid[r + dr * i][c + dc * i] = upper[i];
        }
        const colorObj = WORD_COLORS[idx % WORD_COLORS.length];
        placedWords.push({
          id: 'custom-w-' + idx,
          name: originalName,
          cleanWord: upper,
          r,
          c,
          dr,
          dc,
          color: colorObj.hex,
          bgClass: colorObj.bg,
          borderClass: colorObj.border,
          found: false
        });
        placed = true;
      }
    }
  }

  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
  }

  return {
    id: 'custom-' + Date.now(),
    title: customTitle,
    subtitle: 'Confidential investigation dossier with ' + placedWords.length + ' hidden clues',
    theme: 'custom',
    size,
    difficulty,
    densityLabel,
    badgeText: difficulty.toUpperCase() + ' ' + size + '×' + size,
    grid,
    words: placedWords
  };
}
