import React, { useState } from 'react';
import { X, Sparkles, RefreshCw, Gauge, ShieldAlert } from 'lucide-react';
import { soundFx } from '../utils/audio';
import { DifficultyLevel } from '../types/game';

interface CustomPuzzleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePuzzle: (title: string, words: string[], size: number, difficulty: DifficultyLevel) => void;
}

export const CustomPuzzleModal: React.FC<CustomPuzzleModalProps> = ({
  isOpen,
  onClose,
  onCreatePuzzle,
}) => {
  const [title, setTitle] = useState("Crosscrime: Confidential Evidence File");
  const [wordsText, setWordsText] = useState('KILLER, SUSPECT, ALIBI, EVIDENCE, FORENSIC, POISON, LEDGER, DAGGER, VERDICT');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('normal');
  const [gridSize, setGridSize] = useState<number>(16);

  if (!isOpen) return null;

  const handleDifficultySelect = (diff: DifficultyLevel) => {
    setDifficulty(diff);
    if (diff === 'easy') setGridSize(12);
    else if (diff === 'normal' || diff === 'medium') setGridSize(16);
    else if (diff === 'hard') setGridSize(20);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundFx.playClick();

    const words = wordsText
      .split(/[,\n]+/)
      .map((w) => w.trim())
      .filter((w) => w.length >= 2);

    if (words.length === 0) return;

    onCreatePuzzle(title || 'Custom Case File', words, gridSize, difficulty);
    onClose();
  };

  const handleApplyPreset = (presetTitle: string, presetWords: string, size: number, diff: DifficultyLevel) => {
    soundFx.playClick();
    setTitle(presetTitle);
    setWordsText(presetWords);
    setGridSize(size);
    setDifficulty(diff);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#0e0e11] text-white rounded-3xl border-4 border-[#dc2626] shadow-2xl p-6 sm:p-8 flex flex-col gap-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-white hover:bg-[#141418] active:scale-95 transition-all"
          aria-label="Close Custom Case Builder"
        >
          <X className="w-5 h-5 text-[#dc2626]" />
        </button>

        <div>
          <span className="stamp-box text-[10px] mb-1.5 block w-fit">
            CASE FILE GENERATOR // CLASSIFIED
          </span>
          <h3 className="text-2xl font-black text-white font-headline tracking-wide">
            Draft Custom Investigation Grid
          </h3>
          <p className="text-xs sm:text-sm text-white/80 font-typewriter mt-0.5">
            Hide your own forensic clues, configure board scale, and test your detective wits.
          </p>
        </div>

        {/* Quick Presets */}
        <div>
          <label className="text-xs font-bold text-white font-typewriter uppercase tracking-wider block mb-1.5">
            Investigation Templates
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                handleApplyPreset(
                  "Crosscrime // Evidence File",
                  'KILLER, SUSPECT, ALIBI, EVIDENCE, FORENSIC, POISON, LEDGER, DAGGER, VERDICT',
                  14,
                  'medium'
                )
              }
              className="px-3 py-1.5 text-xs font-bold font-typewriter rounded-lg bg-[#7c070e] hover:bg-[#991b1b] text-white border border-[#dc2626] transition-colors"
            >
              🩸 Crosscrime File
            </button>
            <button
              type="button"
              onClick={() =>
                handleApplyPreset(
                  'Summer Heat Homicide // Cabin Dossier',
                  'HOMICIDE, STRANGLER, BLOODSTAIN, CADAVER, ARSON, CABIN, ALIBI, MOTIVE, WEAPON',
                  14,
                  'medium'
                )
              }
              className="px-3 py-1.5 text-xs font-bold font-typewriter rounded-lg bg-[#141418] hover:bg-[#1e1e26] text-white border border-[#2a2a35] hover:border-[#dc2626] transition-colors"
            >
              ☀️ Summer Homicide
            </button>
            <button
              type="button"
              onClick={() =>
                handleApplyPreset(
                  "Smuggler's Cove // Cartel Contraband",
                  'SMUGGLER, CARTEL, PIRATE, RANSOM, YACHT, AMBUSH, CONTRABAND, FIREARM, CASH',
                  14,
                  'medium'
                )
              }
              className="px-3 py-1.5 text-xs font-bold font-typewriter rounded-lg bg-[#141418] hover:bg-[#1e1e26] text-white border border-[#2a2a35] hover:border-[#dc2626] transition-colors"
            >
              🏝️ Smuggler Cartel
            </button>
            <button
              type="button"
              onClick={() =>
                handleApplyPreset(
                  'Cyanide Confectionery // Poison Inquest',
                  'CYANIDE, ARSENIC, POISON, TOXIN, LETHAL, AUTOPSY, DOSAGE, CORONER, STRYCHNINE',
                  14,
                  'medium'
                )
              }
              className="px-3 py-1.5 text-xs font-bold font-typewriter rounded-lg bg-[#141418] hover:bg-[#1e1e26] text-white border border-[#2a2a35] hover:border-[#dc2626] transition-colors"
            >
              🧪 Cyanide Bakery
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-white font-typewriter uppercase tracking-wider block mb-1">
              Dossier Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dc2626]/50 bg-[#141418] focus:outline-none focus:ring-2 focus:ring-[#dc2626] font-typewriter text-sm text-white"
              placeholder="e.g. Case File #409: The Midnight Alibi"
              required
            />
          </div>

          {/* Difficulty Level & Word Density Selector */}
          <div>
            <label className="text-xs font-bold text-white font-typewriter uppercase tracking-wider block mb-1.5 flex items-center justify-between">
              <span>Difficulty Level & Evidence Density</span>
              <span className="text-[11px] text-[#dc2626] font-mono font-bold">
                {difficulty === 'easy' && '12×12 · 11 Clues (Multi-Directional)'}
                {(difficulty === 'normal' || difficulty === 'medium') && '16×16 · 18 Clues (Standard)'}
                {difficulty === 'hard' && '20×20 · 25 Clues (All Directions)'}
              </span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['easy', 'normal', 'hard'] as DifficultyLevel[]).map((level) => {
                const isSelected = difficulty === level || (difficulty === 'medium' && level === 'normal');
                const labels = {
                  easy: { name: 'EASY', desc: '12×12 · 11 Clues' },
                  normal: { name: 'NORMAL', desc: '16×16 · 18 Clues' },
                  medium: { name: 'NORMAL', desc: '16×16 · 18 Clues' },
                  hard: { name: 'HARD', desc: '20×20 · 25 Clues' }
                }[level];

                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handleDifficultySelect(level)}
                    className={`p-2.5 rounded-xl border text-center transition-all font-typewriter ${
                      isSelected
                        ? 'bg-[#7c070e] text-white border-[#dc2626] shadow-xs'
                        : 'bg-[#141418] text-white border-[#2a2a35] hover:bg-[#1e1e26] hover:border-[#dc2626]'
                    }`}
                  >
                    <div className="text-xs font-black">{labels.name}</div>
                    <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-white/90 font-bold' : 'text-white/60'}`}>
                      {labels.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-white font-typewriter uppercase tracking-wider block mb-1">
              Words / Clues to Hide (comma or line separated)
            </label>
            <textarea
              value={wordsText}
              onChange={(e) => setWordsText(e.target.value)}
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dc2626]/50 bg-[#141418] focus:outline-none focus:ring-2 focus:ring-[#dc2626] font-typewriter text-sm text-white resize-none"
              placeholder="KILLER, ALIBI, EVIDENCE, LEDGER, DAGGER..."
              required
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="flex-1 py-3 px-5 text-sm font-bold font-typewriter text-white bg-[#7c070e] hover:bg-[#991b1b] border border-[#dc2626] rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <ShieldAlert className="w-4 h-4 text-white" />
              <span>Generate Case Board</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-3 px-5 text-sm font-bold font-typewriter text-white bg-[#141418] hover:bg-[#202028] border border-[#2a2a35] rounded-xl transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
