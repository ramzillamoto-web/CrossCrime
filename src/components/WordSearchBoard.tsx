import React, { useState, useRef, useEffect, useCallback } from 'react';
import { WordSearchPuzzle, WordSearchWord, GridCoord, ForensicTool, DifficultyLevel } from '../types/game';
import { soundFx } from '../utils/audio';
import confetti from 'canvas-confetti';
import { Sparkles, Search, Fingerprint, Eye, Zap } from 'lucide-react';

interface WordSearchBoardProps {
  puzzle: WordSearchPuzzle;
  words: WordSearchWord[];
  onWordFound: (wordId: string) => void;
  activeHintWordId: string | null;
  activeForensicTool?: ForensicTool;
  onSelectForensicTool?: (tool: ForensicTool) => void;
  difficulty?: DifficultyLevel;
}

interface MotionPoint {
  x: number;
  y: number;
  timestamp: number;
}

/**
 * Snaps a target coordinate to the nearest valid 8-direction straight line
 * (Horizontal, Vertical, 45-degree Diagonal) from the start coordinate.
 */
function snapToBestDirection(start: GridCoord, target: GridCoord, puzzleSize: number): GridCoord {
  const dr = target.r - start.r;
  const dc = target.c - start.c;
  if (dr === 0 && dc === 0) return start;

  // Calculate angle in radians (-PI to PI)
  const angle = Math.atan2(dr, dc);
  // Divide full circle into 8 slices of 45 deg (PI/4)
  const octant = Math.round(angle / (Math.PI / 4));

  let stepR = 0;
  let stepC = 0;
  switch (octant) {
    case 0:
      stepR = 0;
      stepC = 1;
      break; // East (Right)
    case 1:
      stepR = 1;
      stepC = 1;
      break; // South-East (Down-Right)
    case 2:
      stepR = 1;
      stepC = 0;
      break; // South (Down)
    case 3:
      stepR = 1;
      stepC = -1;
      break; // South-West (Down-Left)
    case 4:
    case -4:
      stepR = 0;
      stepC = -1;
      break; // West (Left)
    case -3:
      stepR = -1;
      stepC = -1;
      break; // North-West (Up-Left)
    case -2:
      stepR = -1;
      stepC = 0;
      break; // North (Up)
    case -1:
      stepR = -1;
      stepC = 1;
      break; // North-East (Up-Right)
  }

  // Use the dominant axis length for count
  const maxDelta = Math.max(Math.abs(dr), Math.abs(dc));
  let count = maxDelta;

  // Clamp within puzzle boundaries
  while (count > 0) {
    const endR = start.r + stepR * count;
    const endC = start.c + stepC * count;
    if (endR >= 0 && endR < puzzleSize && endC >= 0 && endC < puzzleSize) {
      return { r: endR, c: endC };
    }
    count--;
  }

  return start;
}

/**
 * Calculates all cells along the line between start and snapped end.
 */
function calculateLineCells(start: GridCoord, end: GridCoord): GridCoord[] {
  const dr = end.r - start.r;
  const dc = end.c - start.c;
  const stepR = dr === 0 ? 0 : dr > 0 ? 1 : -1;
  const stepC = dc === 0 ? 0 : dc > 0 ? 1 : -1;
  const count = Math.max(Math.abs(dr), Math.abs(dc)) + 1;

  return Array.from({ length: count }, (_, i) => ({
    r: start.r + i * stepR,
    c: start.c + i * stepC,
  }));
}

export const WordSearchBoard: React.FC<WordSearchBoardProps> = ({
  puzzle,
  words,
  onWordFound,
  activeHintWordId,
  activeForensicTool,
  onSelectForensicTool,
  difficulty = 'normal',
}) => {
  const isEasy = difficulty === 'easy';

  // Forensic Tools State
  const [internalTool, setInternalTool] = useState<ForensicTool>('none');
  const activeTool = isEasy ? (activeForensicTool !== undefined ? activeForensicTool : internalTool) : 'none';
  const setTool = (t: ForensicTool) => {
    if (onSelectForensicTool) onSelectForensicTool(t);
    setInternalTool(t);
  };

  const [dustedCoords, setDustedCoords] = useState<string[]>([]);
  const [dusterCharges, setDusterCharges] = useState<number>(3);
  const [loupeCoord, setLoupeCoord] = useState<GridCoord | null>(null);
  const [loupePixelPos, setLoupePixelPos] = useState<{ x: number; y: number } | null>(null);

  // Automatically reset and disable tools on Normal and Hard mode
  useEffect(() => {
    if (!isEasy) {
      setTool('none');
      setDustedCoords([]);
      setLoupeCoord(null);
      setLoupePixelPos(null);
    }
  }, [isEasy]);

  // Reset tool counters on puzzle change
  useEffect(() => {
    setDustedCoords([]);
    setDusterCharges(3);
    setLoupeCoord(null);
    setLoupePixelPos(null);
  }, [puzzle.id]);

  const handleUseDuster = () => {
    if (dusterCharges <= 0) return;
    soundFx.playDusterSpray();
    setDusterCharges((prev) => prev - 1);

    const unfound = words.filter((w) => !w.found);
    const undusted = unfound.filter((w) => !dustedCoords.includes(`${w.r}-${w.c}`));
    if (undusted.length > 0) {
      const toDust = undusted.slice(0, 2).map((w) => `${w.r}-${w.c}`);
      setDustedCoords((prev) => [...prev, ...toDust]);
    }
  };

  const getProximityRadar = (coord: GridCoord | null) => {
    if (!coord) return null;
    const unfound = words.filter((w) => !w.found);
    if (unfound.length === 0) return { label: 'ALL CLUES SECURED', level: 'clear', color: 'text-emerald-500' };

    let minDistance = 999;
    for (const w of unfound) {
      const dist = Math.max(Math.abs(w.r - coord.r), Math.abs(w.c - coord.c));
      if (dist < minDistance) minDistance = dist;
    }

    if (minDistance === 0) {
      return { label: '🔥 EVIDENCE IN SITU // FIRST LETTER IDENTIFIED!', level: 'situ', color: 'text-red-500 font-bold' };
    }
    if (minDistance <= 2) {
      return { label: '🔴 BURNING HOT // FORENSIC TRACE IN CLOSE PROXIMITY', level: 'hot', color: 'text-orange-500 font-bold' };
    }
    if (minDistance <= 4) {
      return { label: '🟡 WARM // RESIDUE DETECTED NEARBY', level: 'warm', color: 'text-amber-500' };
    }
    return { label: '🔵 COLD // PERIMETER CLEAR', level: 'cold', color: 'text-sky-500' };
  };

  // Drag Selection state
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<GridCoord | null>(null);
  const [dragSnappedTarget, setDragSnappedTarget] = useState<GridCoord | null>(null);
  const [selectedCells, setSelectedCells] = useState<GridCoord[]>([]);

  // Real-time motion tracking coordinates for the line effect
  const [pointerMotionPos, setPointerMotionPos] = useState<{ x: number; y: number } | null>(null);
  const [motionTrail, setMotionTrail] = useState<MotionPoint[]>([]);

  // Tap-to-select alternative for accessibility
  const [tapSelectedCell, setTapSelectedCell] = useState<GridCoord | null>(null);

  // Victory / Found animations
  const [recentFoundWordId, setRecentFoundWordId] = useState<string | null>(null);
  const [completedWordAnimation, setCompletedWordAnimation] = useState<{
    word: WordSearchWord;
    cells: GridCoord[];
  } | null>(null);

  // DOM Refs
  const boardRef = useRef<HTMLDivElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Drag tracking refs
  const dragStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const capturedPointerIdRef = useRef<number | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const animFrameRef = useRef<number | null>(null);

  // Grid dimensions for SVG coordinate system
  const [gridDimensions, setGridDimensions] = useState<{ width: number; height: number }>({
    width: 400,
    height: 400,
  });

  // Track grid container dimensions dynamically
  useEffect(() => {
    const el = gridContainerRef.current;
    if (!el) return;

    const updateDim = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setGridDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDim();
    const ro = new ResizeObserver(updateDim);
    ro.observe(el);
    return () => ro.disconnect();
  }, [puzzle.size]);

  /**
   * Calculates the exact center of a cell (x, y) relative to the grid container
   */
  const getCellCenter = useCallback(
    (r: number, c: number): { x: number; y: number } => {
      const cellEl = cellRefs.current.get(`${r}-${c}`);
      const gridEl = gridContainerRef.current;
      if (cellEl && gridEl) {
        const cellRect = cellEl.getBoundingClientRect();
        const gridRect = gridEl.getBoundingClientRect();
        return {
          x: cellRect.left - gridRect.left + cellRect.width / 2,
          y: cellRect.top - gridRect.top + cellRect.height / 2,
        };
      }
      // Fallback proportional calculation
      const cellW = gridDimensions.width > 0 ? gridDimensions.width / puzzle.size : 36;
      const cellH = gridDimensions.height > 0 ? gridDimensions.height / puzzle.size : 36;
      return {
        x: (c + 0.5) * cellW,
        y: (r + 0.5) * cellH,
      };
    },
    [gridDimensions, puzzle.size]
  );

  /**
   * Helper to convert client coordinates (clientX, clientY) to grid coordinate (r, c)
   */
  const getCoordFromPointer = useCallback(
    (clientX: number, clientY: number): GridCoord | null => {
      // 1. Try DOM element detection via data attribute
      const elem = document.elementFromPoint(clientX, clientY);
      const cellElem = elem?.closest('[data-grid-coord]');
      if (cellElem) {
        const coordStr = cellElem.getAttribute('data-grid-coord');
        if (coordStr) {
          const [rStr, cStr] = coordStr.split('-');
          return { r: parseInt(rStr, 10), c: parseInt(cStr, 10) };
        }
      }

      // 2. Fallback to bounding box math
      const gridEl = gridContainerRef.current;
      if (!gridEl) return null;
      const rect = gridEl.getBoundingClientRect();
      const relX = clientX - rect.left;
      const relY = clientY - rect.top;

      const col = Math.max(0, Math.min(puzzle.size - 1, Math.floor((relX / rect.width) * puzzle.size)));
      const row = Math.max(0, Math.min(puzzle.size - 1, Math.floor((relY / rect.height) * puzzle.size)));
      return { r: row, c: col };
    },
    [puzzle.size]
  );

  /**
   * Validates if a set of cells corresponds to any unfound word
   */
  const validateWord = useCallback(
    (cells: GridCoord[]): boolean => {
      if (cells.length < 2) return false;

      const forwardWord = cells.map((cell) => puzzle.grid[cell.r][cell.c]).join('');
      const backwardWord = forwardWord.split('').reverse().join('');

      const matchedWord = words.find((w) => {
        if (w.found) return false;
        const cleanUpper = w.cleanWord.toUpperCase();
        return cleanUpper === forwardWord || cleanUpper === backwardWord;
      });

      if (matchedWord) {
        if (matchedWord.isBonus) {
          soundFx.playGoldBonusFound();
        } else {
          soundFx.playWordFound();
        }

        // Haptic feedback vibration on word found
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try {
            navigator.vibrate(25);
          } catch {
            // ignore
          }
        }

        setRecentFoundWordId(matchedWord.id);
        setCompletedWordAnimation({
          word: matchedWord,
          cells: [...cells],
        });

        // Themed celebration burst
        try {
          if (matchedWord.isBonus) {
            confetti({
              particleCount: 85,
              spread: 85,
              origin: { y: 0.6 },
              colors: ['#ffd700', '#f59e0b', '#fbbf24', '#ffffff', '#b45309'],
            });
          } else {
            confetti({
              particleCount: 50,
              spread: 65,
              origin: { y: 0.65 },
              colors: ['#dc2626', '#b91c1c', '#1c1917', '#ede4d4', '#f59e0b'],
            });
          }
        } catch {
          // ignore
        }

        onWordFound(matchedWord.id);

        setTimeout(() => {
          setCompletedWordAnimation(null);
        }, 1800);

        setTimeout(() => {
          setRecentFoundWordId(null);
        }, 1000);

        return true;
      }

      return false;
    },
    [puzzle.grid, words, onWordFound]
  );

  /**
   * Pointer Down: Starts dragging or prepares tap selection.
   * Works identically on Touchscreen, Mouse, and Stylus.
   */
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only primary mouse button or touch
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();

    const gridEl = gridContainerRef.current;
    if (!gridEl) return;

    const coord = getCoordFromPointer(e.clientX, e.clientY);
    if (!coord) return;

    // Capture pointer on grid container so touchmove/pointermove NEVER loses tracking
    try {
      gridEl.setPointerCapture(e.pointerId);
      capturedPointerIdRef.current = e.pointerId;
    } catch {
      // ignore
    }

    const rect = gridEl.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;

    isDraggingRef.current = true;
    setIsDragging(true);
    setDragStart(coord);
    setDragSnappedTarget(coord);
    setSelectedCells([coord]);
    setPointerMotionPos({ x: relX, y: relY });
    setMotionTrail([{ x: relX, y: relY, timestamp: Date.now() }]);
    dragStartPosRef.current = { x: e.clientX, y: e.clientY };

    soundFx.playLetterSelect(1);
  };

  /**
   * Pointer Move: Tracks user motion with line effects and snaps line to 8 directions.
   */
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !dragStart) return;
    e.preventDefault();

    const gridEl = gridContainerRef.current;
    if (!gridEl) return;

    const rect = gridEl.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;

    // Motion smoothing via requestAnimationFrame
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
    }

    animFrameRef.current = requestAnimationFrame(() => {
      animFrameRef.current = null;
      setPointerMotionPos({ x: relX, y: relY });

      // Add to motion trail (fade older points)
      const now = Date.now();
      setMotionTrail((prev) => {
        const next = [...prev, { x: relX, y: relY, timestamp: now }];
        return next.filter((p) => now - p.timestamp < 350).slice(-8);
      });

      // Find cell under pointer
      const targetCoord = getCoordFromPointer(clientX, clientY);
      if (targetCoord) {
        // Snap to valid horizontal, vertical, or 45-deg diagonal
        const snapped = snapToBestDirection(dragStart, targetCoord, puzzle.size);
        setDragSnappedTarget(snapped);

        const newCells = calculateLineCells(dragStart, snapped);
        setSelectedCells(newCells);

        if (newCells.length > selectedCells.length) {
          soundFx.playLetterSelect(newCells.length);
        }
      }
    });
  };

  /**
   * Pointer Up: Completes word selection and validates against puzzle clues.
   */
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    e.preventDefault();

    const gridEl = gridContainerRef.current;
    if (gridEl && capturedPointerIdRef.current !== null) {
      try {
        gridEl.releasePointerCapture(capturedPointerIdRef.current);
      } catch {
        // ignore
      }
      capturedPointerIdRef.current = null;
    }

    isDraggingRef.current = false;
    setIsDragging(false);

    // Calculate drag distance to differentiate between a tap and a drag
    let isTap = false;
    if (dragStartPosRef.current) {
      const dist = Math.hypot(
        e.clientX - dragStartPosRef.current.x,
        e.clientY - dragStartPosRef.current.y
      );
      if (dist < 10 && selectedCells.length <= 1) {
        isTap = true;
      }
    }

    if (isTap && dragStart) {
      // Tap mode fallback: Click start cell, then click end cell
      if (!tapSelectedCell) {
        setTapSelectedCell(dragStart);
        soundFx.playLetterSelect(1);
      } else if (tapSelectedCell.r === dragStart.r && tapSelectedCell.c === dragStart.c) {
        // Deselect if tapped same cell
        setTapSelectedCell(null);
      } else {
        // User tapped start then end
        const snapped = snapToBestDirection(tapSelectedCell, dragStart, puzzle.size);
        const tapLineCells = calculateLineCells(tapSelectedCell, snapped);
        const success = validateWord(tapLineCells);
        if (!success) {
          soundFx.playError();
          // Move tap selection to newly clicked cell
          setTapSelectedCell(dragStart);
        } else {
          setTapSelectedCell(null);
        }
      }
    } else {
      // Drag selection validation
      if (selectedCells.length >= 2) {
        const found = validateWord(selectedCells);
        if (!found) {
          soundFx.playError();
        }
      }
      // Clear tap selection if user dragged
      setTapSelectedCell(null);
    }

    // Reset drag selection state
    setDragStart(null);
    setDragSnappedTarget(null);
    setSelectedCells([]);
    setPointerMotionPos(null);
    setMotionTrail([]);
    dragStartPosRef.current = null;
  };

  /**
   * Pointer Cancel: Clean reset if touch interaction is interrupted
   */
  const handlePointerCancel = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
    setDragStart(null);
    setDragSnappedTarget(null);
    setSelectedCells([]);
    setPointerMotionPos(null);
    setMotionTrail([]);
    dragStartPosRef.current = null;
  };

  // Global window pointer up listener as a safeguard
  useEffect(() => {
    const handleGlobalPointerUp = () => {
      if (isDraggingRef.current) {
        handlePointerCancel();
      }
    };
    window.addEventListener('pointerup', handleGlobalPointerUp);
    window.addEventListener('pointercancel', handleGlobalPointerUp);
    return () => {
      window.removeEventListener('pointerup', handleGlobalPointerUp);
      window.removeEventListener('pointercancel', handleGlobalPointerUp);
    };
  }, []);

  // Helper to check if cell is in current drag selection
  const isCellSelected = (r: number, c: number) => {
    return selectedCells.some((cell) => cell.r === r && cell.c === c);
  };

  // Helper to check if cell is tapped start
  const isCellTapSelected = (r: number, c: number) => {
    return tapSelectedCell?.r === r && tapSelectedCell?.c === c;
  };

  // Helper to check if cell belongs to any found words
  const getCellFoundWords = (r: number, c: number): WordSearchWord[] => {
    return words.filter((w) => {
      if (!w.found) return false;
      for (let i = 0; i < w.cleanWord.length; i++) {
        if (w.r + w.dr * i === r && w.c + w.dc * i === c) {
          return true;
        }
      }
      return false;
    });
  };

  // Helper to check if cell is the first letter of active hint
  const isCellHinted = (r: number, c: number) => {
    if (!activeHintWordId) return false;
    const word = words.find((w) => w.id === activeHintWordId);
    if (!word || word.found) return false;
    return word.r === r && word.c === c;
  };

  // Cell width in SVG coordinate space
  const cellWidth = gridDimensions.width > 0 ? gridDimensions.width / puzzle.size : 36;
  const capsuleStrokeWidth = Math.max(18, cellWidth * 0.74);

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {/* Clean Flat Evidence Board Surface */}
      <div className="w-full max-w-[680px] flex justify-center py-1 sm:py-2">
        <div
          ref={boardRef}
          className="relative w-full p-1.5 sm:p-3.5 rounded-2xl sm:rounded-3xl bg-[#0e0e11] border-2 sm:border-4 border-[#dc2626] shadow-[0_20px_50px_rgba(0,0,0,0.9),0_0_30px_rgba(220,38,38,0.35)] user-select-none touch-none"
        >
          {/* Forensic Case File Header Bar */}
          <div className="flex items-center justify-between px-1.5 sm:px-2 pb-1.5 sm:pb-2 mb-1.5 border-b-2 border-[#dc2626]/50 text-[10px] sm:text-xs font-typewriter text-white">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="stamp-box text-[8px] sm:text-[9px] py-0.2 px-1.5 font-bold">CASE EVIDENCE MATRIX</span>
              <span className="font-mono font-bold text-[10px] sm:text-xs text-white">
                GRID {puzzle.size}×{puzzle.size}
              </span>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5 text-[#dc2626] font-bold font-mono text-[10px] sm:text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626] inline-block animate-pulse" />
              <span>CROSSCRIME</span>
            </div>
          </div>

          {/* Inner Forensic Game Grid Surface */}
          <div className={`p-1 sm:p-2.5 rounded-xl sm:rounded-2xl border-2 shadow-inner relative overflow-hidden transition-all duration-300 ${
            activeTool === 'uv_light'
              ? 'bg-[#0f0c1b] border-purple-800/80 shadow-[0_0_25px_rgba(168,85,247,0.35)]'
              : 'bg-[#0e0e11] border-[#dc2626]/70'
          }`}>
            {/* Interactive Grid Container with Unified Pointer Management */}
            <div
              ref={gridContainerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
              className="relative grid w-full aspect-square touch-none select-none cursor-crosshair"
              style={{
                gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                gap: puzzle.size <= 10 ? '2px' : puzzle.size <= 14 ? '1.5px' : '1px',
              }}
            >
              {/* Dynamic SVG Crossing Line & Motion Trail Overlay */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none z-15 overflow-visible"
                viewBox={`0 0 ${gridDimensions.width} ${gridDimensions.height}`}
              >
                <defs>
                  {/* Forensic Glow Filter */}
                  <filter id="laserGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>

                  {/* Evidence Thread Glow */}
                  <filter id="evidenceGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* 1. Motion Trail Particles (Following user's swipe / cursor motion) */}
                {motionTrail.map((pt, idx) => {
                  const progress = (idx + 1) / Math.max(1, motionTrail.length);
                  const radius = 2.5 + progress * 5;
                  const opacity = 0.15 + progress * 0.55;
                  return (
                    <circle
                      key={`trail-${pt.timestamp}-${idx}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={radius}
                      fill="#dc2626"
                      opacity={opacity}
                      filter="url(#evidenceGlow)"
                    />
                  );
                })}

                {/* 3. Active Drag Crossing Line Effect */}
                {dragStart && dragSnappedTarget && (
                  (() => {
                    const p1 = getCellCenter(dragStart.r, dragStart.c);
                    const p2 = getCellCenter(dragSnappedTarget.r, dragSnappedTarget.c);
                    const hasMultiCells = selectedCells.length >= 2;

                    return (
                      <g className="transition-all animate-line-glow">
                        {/* Outer high-energy crimson laser glow */}
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke="#dc2626"
                          strokeWidth={capsuleStrokeWidth * 1.35}
                          strokeLinecap="round"
                          opacity="0.4"
                          filter="url(#laserGlow)"
                        />
                        {/* Main vibrant crimson crossing capsule */}
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke="#b91c1c"
                          strokeWidth={capsuleStrokeWidth}
                          strokeLinecap="round"
                          opacity="0.75"
                        />
                        {/* Inner hot white laser core */}
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke="#ffffff"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          opacity="0.95"
                        />
                        {/* Inner crisp laser core */}
                        {hasMultiCells && (
                          <line
                            x1={p1.x}
                            y1={p1.y}
                            x2={p2.x}
                            y2={p2.y}
                            stroke="#fecaca"
                            strokeWidth="2"
                            strokeLinecap="round"
                            opacity="0.85"
                          />
                        )}

                        {/* Start Node Pushpin & Pulse Ring */}
                        <circle
                          cx={p1.x}
                          cy={p1.y}
                          r={capsuleStrokeWidth * 0.55}
                          fill="#dc2626"
                          opacity="0.35"
                          className="animate-ping"
                        />
                        <circle
                          cx={p1.x}
                          cy={p1.y}
                          r={capsuleStrokeWidth * 0.4}
                          fill="#dc2626"
                          stroke="#ffffff"
                          strokeWidth="2.5"
                        />
                        <circle cx={p1.x} cy={p1.y} r="3" fill="#ffffff" />

                        {/* End Node Marker */}
                        {hasMultiCells && (
                          <>
                            <circle
                              cx={p2.x}
                              cy={p2.y}
                              r={capsuleStrokeWidth * 0.4}
                              fill="#dc2626"
                              stroke="#ffffff"
                              strokeWidth="2.5"
                            />
                            <circle cx={p2.x} cy={p2.y} r="3" fill="#ffffff" />
                          </>
                        )}

                        {/* Elastic motion tracer from snapped target to actual finger / cursor point */}
                        {pointerMotionPos && (
                          (() => {
                            const distToSnap = Math.hypot(
                              pointerMotionPos.x - p2.x,
                              pointerMotionPos.y - p2.y
                            );
                            if (distToSnap > 8) {
                              return (
                                <line
                                  x1={p2.x}
                                  y1={p2.y}
                                  x2={pointerMotionPos.x}
                                  y2={pointerMotionPos.y}
                                  stroke="#ef4444"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  opacity="0.75"
                                />
                              );
                            }
                            return null;
                          })()
                        )}
                      </g>
                    );
                  })()
                )}

                {/* 4. Tap-Select Indicator if user locked start cell */}
                {tapSelectedCell && !dragStart && (
                  (() => {
                    const p = getCellCenter(tapSelectedCell.r, tapSelectedCell.c);
                    return (
                      <g>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="22"
                          fill="none"
                          stroke="#dc2626"
                          strokeWidth="2.5"
                          className="animate-ping"
                          opacity="0.5"
                        />
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="14"
                          fill="#dc2626"
                          stroke="#ffffff"
                          strokeWidth="2.5"
                          opacity="0.85"
                        />
                      </g>
                    );
                  })()
                )}

                {/* 5. Real-Time User Motion Follower Reticle (under finger or mouse) */}
                {pointerMotionPos && isDragging && (
                  <g className="transition-transform duration-75">
                    {/* Scanner / Radar ring */}
                    <circle
                      cx={pointerMotionPos.x}
                      cy={pointerMotionPos.y}
                      r="16"
                      fill="rgba(220, 38, 38, 0.18)"
                      stroke="#dc2626"
                      strokeWidth="1.5"
                    />
                    {/* Crosshair ticks */}
                    <line
                      x1={pointerMotionPos.x - 22}
                      y1={pointerMotionPos.y}
                      x2={pointerMotionPos.x - 12}
                      y2={pointerMotionPos.y}
                      stroke="#dc2626"
                      strokeWidth="2"
                    />
                    <line
                      x1={pointerMotionPos.x + 12}
                      y1={pointerMotionPos.y}
                      x2={pointerMotionPos.x + 22}
                      y2={pointerMotionPos.y}
                      stroke="#dc2626"
                      strokeWidth="2"
                    />
                    <line
                      x1={pointerMotionPos.x}
                      y1={pointerMotionPos.y - 22}
                      x2={pointerMotionPos.x}
                      y2={pointerMotionPos.y - 12}
                      stroke="#dc2626"
                      strokeWidth="2"
                    />
                    <line
                      x1={pointerMotionPos.x}
                      y1={pointerMotionPos.y + 12}
                      x2={pointerMotionPos.x}
                      y2={pointerMotionPos.y + 22}
                      stroke="#dc2626"
                      strokeWidth="2"
                    />
                    {/* Center bead */}
                    <circle
                      cx={pointerMotionPos.x}
                      cy={pointerMotionPos.y}
                      r="4.5"
                      fill="#ffffff"
                      stroke="#dc2626"
                      strokeWidth="2"
                    />
                  </g>
                )}

                {/* 6. Dynamic Spinning Sparkle Stars for the Solved Correct Word */}
                {completedWordAnimation && (
                  <g className="pointer-events-none z-30">
                    {completedWordAnimation.cells.map((cell, cIdx) => {
                      const pt = getCellCenter(cell.r, cell.c);
                      return (
                        <g
                          key={`sparkle-${cell.r}-${cell.c}-${cIdx}`}
                          className="animate-spin-star"
                          style={{
                            transformOrigin: `${pt.x}px ${pt.y}px`,
                            animationDelay: `${cIdx * 75 + 100}ms`,
                          }}
                        >
                          <circle cx={pt.x} cy={pt.y} r="18" fill="rgba(251, 191, 36, 0.3)" />
                          {/* 4-point radiant star */}
                          <path
                            d={`M ${pt.x} ${pt.y - 12} Q ${pt.x} ${pt.y} ${pt.x + 12} ${pt.y} Q ${pt.x} ${pt.y} ${pt.x} ${pt.y + 12} Q ${pt.x} ${pt.y} ${pt.x - 12} ${pt.y} Z`}
                            fill="#fbbf24"
                            stroke="#ffffff"
                            strokeWidth="1.5"
                          />
                        </g>
                      );
                    })}
                  </g>
                )}
              </svg>

              {/* Letter Tiles */}
              {puzzle.grid.map((row, r) =>
                row.map((letter, c) => {
                  const key = `${r}-${c}`;
                  const selected = isCellSelected(r, c);
                  const isTapStart = isCellTapSelected(r, c);
                  const foundWords = getCellFoundWords(r, c);
                  const isFound = foundWords.length > 0;
                  const isHint = isCellHinted(r, c);
                  const isRecent =
                    recentFoundWordId && foundWords.some((w) => w.id === recentFoundWordId);
                  const animCellIndex = completedWordAnimation
                    ? completedWordAnimation.cells.findIndex((cell) => cell.r === r && cell.c === c)
                    : -1;
                  const isWordPopping = animCellIndex !== -1;

                  const isUnfoundClueCell = !isFound && words.some((w) => {
                    if (w.found) return false;
                    for (let i = 0; i < w.cleanWord.length; i++) {
                      if (w.r + w.dr * i === r && w.c + w.dc * i === c) return true;
                    }
                    return false;
                  });
                  const isDusted = dustedCoords.includes(key);
                  const isLoupeHovered = activeTool === 'magnifier' && loupeCoord?.r === r && loupeCoord?.c === c;

                  // Determine tile styling
                  let tileBg = 'bg-[#141418] text-white';
                  let tileShadow = 'shadow-[0_2px_0_#000000,0_2px_4px_rgba(0,0,0,0.8)]';
                  let tileBorder = 'border border-[#2a2a35] hover:border-[#dc2626]';
                  let tileGlow = '';

                  const isBonusWord = foundWords.some((w) => w.isBonus);
                  const isCurrentPoppingBonus = completedWordAnimation?.word.isBonus && isWordPopping;

                  if (isFound) {
                    const dominantWord = foundWords[foundWords.length - 1];
                    if (isBonusWord) {
                      tileBg = 'gold-tile-shimmer text-amber-950 font-black';
                      tileBorder = 'border-amber-300';
                      tileShadow = 'shadow-[0_0_14px_rgba(245,158,11,0.7)]';
                    } else {
                      tileBg = dominantWord.bgClass + ' text-white font-black';
                      tileBorder = dominantWord.borderClass;
                      tileShadow = 'shadow-xs';
                    }
                  } else if (activeTool === 'uv_light') {
                    if (isUnfoundClueCell) {
                      tileBg = 'bg-[#261747] text-[#e9d5ff] font-black drop-shadow-[0_0_8px_#c084fc]';
                      tileBorder = 'border-purple-500/80';
                      tileShadow = 'shadow-[0_0_10px_rgba(168,85,247,0.55)]';
                    } else {
                      tileBg = 'bg-[#141024] text-[#5e567d]';
                      tileBorder = 'border-purple-950/60';
                    }
                  }

                  if (selected || isTapStart) {
                    tileBg = 'bg-[#7c070e] text-white font-black scale-105 z-20';
                    tileShadow = 'shadow-[0_0_18px_rgba(220,38,38,0.95)]';
                    tileBorder = 'border-2 border-[#ff0000]';
                  }

                  if (isHint) {
                    tileGlow = 'ring-4 ring-[#dc2626] ring-offset-2 ring-offset-[#0e0e11] animate-pulse z-25';
                  }

                  if (isDusted && !isFound) {
                    tileShadow += ' ring-2 ring-stone-400 ring-offset-1';
                    tileBorder = 'border-stone-500';
                  }

                  if (isLoupeHovered) {
                    tileGlow += ' ring-4 ring-amber-400 scale-125 z-35 shadow-2xl';
                  }

                  return (
                    <div
                      key={key}
                      data-grid-coord={key}
                      onPointerEnter={() => {
                        if (activeTool === 'magnifier') {
                          setLoupeCoord({ r, c });
                        }
                      }}
                      ref={(el) => {
                        if (el) cellRefs.current.set(key, el);
                        else cellRefs.current.delete(key);
                      }}
                      className={`relative flex items-center justify-center font-typewriter font-bold select-none cursor-pointer border transition-transform duration-100 ${
                        puzzle.size <= 12
                          ? 'rounded-md sm:rounded-xl'
                          : puzzle.size <= 16
                          ? 'rounded-[3.5px] sm:rounded-lg'
                          : 'rounded-[2px] sm:rounded-md'
                      } ${tileBg} ${tileBorder} ${tileShadow} ${tileGlow} ${
                        isCurrentPoppingBonus
                          ? 'animate-gold-spin-bounce z-35'
                          : isWordPopping
                          ? 'animate-spin-bounce z-30'
                          : isRecent
                          ? 'animate-tile-flip'
                          : ''
                      }`}
                      style={{
                        aspectRatio: '1 / 1',
                        animationDelay: isWordPopping ? `${animCellIndex * 75}ms` : undefined,
                        fontSize:
                          puzzle.size <= 10
                            ? 'clamp(14px, 4.8vw, 22px)'
                            : puzzle.size <= 14
                            ? 'clamp(11px, 3.6vw, 17px)'
                            : 'clamp(8.5px, 2.5vw, 13px)',
                      }}
                    >
                      <span className="relative z-20 pointer-events-none">{letter}</span>

                      {/* Carbon Fingerprint Soot Graphic */}
                      {isDusted && !isFound && (
                        <span className="absolute inset-0 flex items-center justify-center text-stone-900/40 pointer-events-none z-10">
                          <Fingerprint className="w-full h-full p-0.5 scale-95" />
                        </span>
                      )}

                      {/* Hint Beacon Pin */}
                      {isHint && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#dc2626] rounded-full border-2 border-white shadow-xs animate-ping pointer-events-none" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Forensic Field Kit Toolbelt - Only active and rendered on EASY mode */}
          {isEasy && (
            <div className="flex flex-col gap-1.5 p-1.5 sm:p-2 bg-[#0e0e11] rounded-xl sm:rounded-2xl border border-[#dc2626] mt-2 shadow-xs text-xs font-mono">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-white px-1 font-typewriter hidden xs:inline">
                  FIELD KIT:
                </span>
                
                <div className="grid grid-cols-3 gap-1.5 w-full xs:w-auto xs:flex xs:items-center">
                  {/* Tool 1: UV Light */}
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playUVClick();
                      setTool(activeTool === 'uv_light' ? 'none' : 'uv_light');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border font-bold flex items-center justify-center gap-1.5 text-xs transition-all active:scale-95 ${
                      activeTool === 'uv_light'
                        ? 'bg-[#7c070e] text-white border-2 border-[#ff0000] shadow-[0_0_12px_rgba(220,38,38,0.7)] animate-pulse'
                        : 'bg-[#141418] text-white border-[#2a2a35] hover:bg-[#1e1e26] hover:border-[#dc2626] active:bg-[#7c070e]'
                    }`}
                    title="Toggle UV Blacklight to reveal faint fluorescent evidence traces"
                  >
                    <Eye className={`w-4 h-4 ${activeTool === 'uv_light' ? 'text-white' : 'text-[#dc2626]'}`} />
                    <span className="text-[11px] font-bold">UV</span>
                  </button>

                  {/* Tool 2: Fingerprint Duster */}
                  <button
                    type="button"
                    onClick={handleUseDuster}
                    disabled={dusterCharges <= 0}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border font-bold flex items-center justify-center gap-1.5 text-xs transition-all active:scale-95 ${
                      dusterCharges > 0
                        ? 'bg-[#141418] text-white border-[#2a2a35] hover:bg-[#1e1e26] hover:border-[#dc2626] active:bg-[#7c070e]'
                        : 'bg-stone-900/60 text-stone-500 border-stone-800 cursor-not-allowed'
                    }`}
                    title="Dust magnetic carbon powder over unfound clue starting letters"
                  >
                    <Fingerprint className="w-4 h-4 text-stone-400" />
                    <span className="text-[11px] font-bold">DUST</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#7c070e] text-white border border-[#dc2626] text-[10px] font-bold font-mono">
                      {dusterCharges}
                    </span>
                  </button>

                  {/* Tool 3: Magnifier / Heatmap */}
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setTool(activeTool === 'magnifier' ? 'none' : 'magnifier');
                    }}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border font-bold flex items-center justify-center gap-1.5 text-xs transition-all active:scale-95 ${
                      activeTool === 'magnifier'
                        ? 'bg-[#7c070e] text-white border-2 border-[#ff0000] shadow-[0_0_12px_rgba(220,38,38,0.7)]'
                        : 'bg-[#141418] text-white border-[#2a2a35] hover:bg-[#1e1e26] hover:border-[#dc2626] active:bg-[#7c070e]'
                    }`}
                    title="Toggle Forensic Magnifier & Clue Proximity Radar"
                  >
                    <Search className={`w-4 h-4 ${activeTool === 'magnifier' ? 'text-white' : 'text-[#dc2626]'}`} />
                    <span className="text-[11px] font-bold">LOUPE</span>
                  </button>
                </div>
              </div>

              {/* Active Tool Status / Radar indicator */}
              {activeTool === 'magnifier' && (
                <div className="text-[10px] font-mono px-2 py-1 rounded-lg bg-black/85 text-amber-300 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
                  <span className="truncate">{getProximityRadar(loupeCoord)?.label || 'SWIPE OR HOVER BOARD TO PROBE RESIDUE'}</span>
                </div>
              )}
              {activeTool === 'uv_light' && (
                <div className="text-[10px] font-mono px-2 py-1 rounded-lg bg-purple-950 text-purple-300 border border-purple-700 flex items-center gap-1.5 mt-0.5 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse shrink-0" />
                  <span className="truncate">FLUORESCENCE ACTIVE · TRACE RESIDUE LUMINESCING</span>
                </div>
              )}
            </div>
          )}

          {/* Floating Word Completion Stamp Banner with Spinning Bouncing Entrance */}
          {completedWordAnimation && (
            <div
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-40 w-[90%] max-w-sm ${
                completedWordAnimation.word.isBonus ? 'animate-gold-banner' : 'animate-spin-bounce-banner'
              }`}
            >
              <div
                className={`px-5 py-3.5 rounded-2xl font-extrabold shadow-2xl flex items-center justify-center gap-3 border-2 backdrop-blur-md mx-auto ${
                  completedWordAnimation.word.isBonus
                    ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-amber-950 border-yellow-200 shadow-[0_0_40px_rgba(245,158,11,0.9)]'
                    : 'bg-[#7c070e] text-white border-2 border-[#dc2626] shadow-[0_0_30px_rgba(220,38,38,0.7)]'
                }`}
              >
                <span className="text-2xl animate-spin shrink-0">
                  {completedWordAnimation.word.isBonus ? '⭐' : '✨'}
                </span>
                <div className="text-center min-w-0">
                  <div
                    className={`text-[10px] sm:text-xs font-mono tracking-widest uppercase font-bold flex items-center justify-center gap-1.5 ${
                      completedWordAnimation.word.isBonus ? 'text-amber-950 opacity-90' : 'opacity-90'
                    }`}
                  >
                    <span>{completedWordAnimation.word.isBonus ? 'KEY BONUS EVIDENCE' : 'CLUE SECURED'}</span>
                    <span>·</span>
                    <span>{completedWordAnimation.word.isBonus ? 'GOLDEN DISCOVERY' : 'VERDICT EVIDENCE'}</span>
                  </div>
                  <div className="text-base sm:text-xl font-typewriter font-black tracking-wide truncate">
                    {completedWordAnimation.word.name}
                  </div>
                </div>
                <span className="text-2xl animate-bounce shrink-0">
                  {completedWordAnimation.word.isBonus ? '✨' : '🔍'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
