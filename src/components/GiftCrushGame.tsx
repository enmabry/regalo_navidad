import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { RotateCcw, ArrowLeft, Gift, Sparkles, Infinity as InfinityIcon } from 'lucide-react';
import { giftConfig } from '../config/giftConfig';
import { soundEngine, type VoiceMood } from '../audio/soundEngine';
import { CoquetteBow, FourPointStar, OilPastelDivider } from './EditorialBackdrop';
import { MonitoCharacter } from './MonitoCharacter';

const GRID_SIZE = 7;
const NUM_TYPES = 6; // 6 real gift sprites in /assets/sprites/regalos-spritesheet.png
const INITIAL_MOVES = 20;
const BEST_SCORE_KEY = 'regalo_navidad_crush_best';

interface Tile {
  id: number;
  type: number; // 0..5
  matched?: boolean;
}

interface Coord {
  r: number;
  c: number;
}

interface ScorePopup {
  id: number;
  text: string;
  subtext?: string;
}

const EDITORIAL_CONFETTI = ['#681326', '#B81D24', '#F0B7C5', '#C69F4E', '#2A5748', '#DFC7AD'];

let globalTileId = 1;
const nextTileId = () => {
  globalTileId += 1;
  return globalTileId;
};

function findMatches(board: Tile[][]): { matchedKeys: Set<string>; maxRun: number } {
  const matchedKeys = new Set<string>();
  let maxRun = 0;

  // Horizontal scan
  for (let r = 0; r < GRID_SIZE; r++) {
    let runStart = 0;
    for (let c = 1; c <= GRID_SIZE; c++) {
      const same = c < GRID_SIZE && board[r][c].type === board[r][runStart].type;
      if (!same) {
        const len = c - runStart;
        if (len >= 3) {
          maxRun = Math.max(maxRun, len);
          for (let k = runStart; k < c; k++) matchedKeys.add(`${r},${k}`);
        }
        runStart = c;
      }
    }
  }

  // Vertical scan
  for (let c = 0; c < GRID_SIZE; c++) {
    let runStart = 0;
    for (let r = 1; r <= GRID_SIZE; r++) {
      const same = r < GRID_SIZE && board[r][c].type === board[runStart][c].type;
      if (!same) {
        const len = r - runStart;
        if (len >= 3) {
          maxRun = Math.max(maxRun, len);
          for (let k = runStart; k < r; k++) matchedKeys.add(`${k},${c}`);
        }
        runStart = r;
      }
    }
  }

  return { matchedKeys, maxRun };
}

function swapClone(board: Tile[][], a: Coord, b: Coord): Tile[][] {
  const next = board.map((row) => row.slice());
  const tmp = next[a.r][a.c];
  next[a.r][a.c] = next[b.r][b.c];
  next[b.r][b.c] = tmp;
  return next;
}

function hasAnyValidMove(board: Tile[][]): boolean {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (c + 1 < GRID_SIZE) {
        const swapped = swapClone(board, { r, c }, { r, c: c + 1 });
        if (findMatches(swapped).matchedKeys.size > 0) return true;
      }
      if (r + 1 < GRID_SIZE) {
        const swapped = swapClone(board, { r, c }, { r: r + 1, c });
        if (findMatches(swapped).matchedKeys.size > 0) return true;
      }
    }
  }
  return false;
}

function createInitialBoard(): Tile[][] {
  for (let attempt = 0; attempt < 30; attempt++) {
    const board: Tile[][] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const row: Tile[] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        const forbidden = new Set<number>();
        if (c >= 2 && row[c - 1].type === row[c - 2].type) {
          forbidden.add(row[c - 1].type);
        }
        if (r >= 2 && board[r - 1][c].type === board[r - 2][c].type) {
          forbidden.add(board[r - 1][c].type);
        }
        const choices: number[] = [];
        for (let t = 0; t < NUM_TYPES; t++) {
          if (!forbidden.has(t)) choices.push(t);
        }
        const chosen = choices[Math.floor(Math.random() * choices.length)];
        row.push({ id: nextTileId(), type: chosen });
      }
      board.push(row);
    }
    if (hasAnyValidMove(board)) return board;
  }
  // Safe fallback
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({
      id: nextTileId(),
      type: Math.floor(Math.random() * NUM_TYPES),
    }))
  );
}

function applyGravityAndRefill(board: Tile[][], matchedKeys: Set<string>): Tile[][] {
  const next: Tile[][] = Array.from({ length: GRID_SIZE }, () =>
    new Array<Tile>(GRID_SIZE)
  );

  for (let c = 0; c < GRID_SIZE; c++) {
    const survivors: Tile[] = [];
    for (let r = GRID_SIZE - 1; r >= 0; r--) {
      if (!matchedKeys.has(`${r},${c}`)) {
        survivors.push({ ...board[r][c], matched: false });
      }
    }
    let writeRow = GRID_SIZE - 1;
    for (const tile of survivors) {
      next[writeRow][c] = tile;
      writeRow--;
    }
    while (writeRow >= 0) {
      next[writeRow][c] = {
        id: nextTileId(),
        type: Math.floor(Math.random() * NUM_TYPES),
      };
      writeRow--;
    }
  }
  return next;
}

const sleep = (ms: number) => new Promise((res) => window.setTimeout(res, ms));

interface GiftCrushGameProps {
  onBackToMenu: () => void;
  onStartExperience: () => void;
}

export const GiftCrushGame: React.FC<GiftCrushGameProps> = ({
  onBackToMenu,
  onStartExperience,
}) => {
  const [board, setBoard] = useState<Tile[][]>(() => createInitialBoard());
  const [selected, setSelected] = useState<Coord | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem(BEST_SCORE_KEY) || 0);
    } catch {
      return 0;
    }
  });
  const [movesLeft, setMovesLeft] = useState(INITIAL_MOVES);
  const [isEndless, setIsEndless] = useState(false);
  const [roundFinished, setRoundFinished] = useState(false);
  const [comboText, setComboText] = useState<ScorePopup | null>(null);
  const [monitoMood, setMonitoMood] = useState<VoiceMood>('happy');
  const [monitoLine, setMonitoLine] = useState(
    '¡Junta 3 o más regalitos iguales deslizando o tocando dos vecinos!'
  );
  const [isShuffling, setIsShuffling] = useState(false);

  const dragStartRef = useRef<{ r: number; c: number; x: number; y: number } | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      try {
        window.localStorage.setItem(BEST_SCORE_KEY, String(score));
      } catch {
        // ignore storage errors
      }
    }
  }, [score, bestScore]);

  const showFloatingPopup = (text: string, subtext?: string) => {
    const id = Date.now() + Math.random();
    setComboText({ id, text, subtext });
    window.setTimeout(() => {
      setComboText((curr) => (curr?.id === id ? null : curr));
    }, 1050);
  };

  const resetGame = (endlessMode = false) => {
    soundEngine.unlock();
    soundEngine.playButtonClick();
    setBoard(createInitialBoard());
    setSelected(null);
    setIsBusy(false);
    setScore(0);
    setMovesLeft(INITIAL_MOVES);
    setIsEndless(endlessMode);
    setRoundFinished(false);
    setMonitoMood('happy');
    setMonitoLine(
      endlessMode
        ? '¡Modo libre infinito activado! Juega todo lo que quieras sin límite de movimientos.'
        : '¡Nueva partida! Junta 3 o más regalitos de la colección para sumar puntos.'
    );
  };

  const attemptSwap = async (a: Coord, b: Coord) => {
    if (isBusy || roundFinished) return;
    if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return;

    soundEngine.unlock();
    setSelected(null);
    setIsBusy(true);
    soundEngine.playSwap();

    // 1. Visually swap
    let working = swapClone(board, a, b);
    setBoard(working);
    await sleep(170);
    if (!mountedRef.current) return;

    // 2. Check if valid match
    let { matchedKeys, maxRun } = findMatches(working);
    if (matchedKeys.size === 0) {
      // Bounce back gently
      soundEngine.playCheekyBoing(1);
      setBoard(board);
      setMonitoMood('cheeky');
      setMonitoLine('¡Casi! Prueba a alinear 3 regalos iguales seguidos.');
      await sleep(180);
      if (mountedRef.current) setIsBusy(false);
      return;
    }

    // Valid move! Consume 1 move if not in endless mode
    const nextMoves = isEndless ? movesLeft : Math.max(0, movesLeft - 1);
    if (!isEndless) setMovesLeft(nextMoves);

    // 3. Cascade resolve loop
    let combo = 1;
    let totalTurnPoints = 0;

    while (matchedKeys.size > 0) {
      const isBig = maxRun >= 4 || matchedKeys.size >= 5;
      const gained = matchedKeys.size * 30 * combo + (isBig ? 100 : 0);
      totalTurnPoints += gained;

      soundEngine.playMatchCombo(combo, isBig);

      // Highlight matched tiles
      const marked = working.map((row, r) =>
        row.map((tile, c) =>
          matchedKeys.has(`${r},${c}`) ? { ...tile, matched: true } : tile
        )
      );
      setBoard(marked);
      setScore((prev) => prev + gained);

      if (combo >= 2 || isBig) {
        showFloatingPopup(
          `+${gained}`,
          combo >= 2 ? `¡COMBO ×${combo}!` : '¡REGALO ESTRELLA!'
        );
        setMonitoMood('celebrating');
        setMonitoLine(
          combo >= 3
            ? `¡BRUTAL! ¡Cascada ×${combo}, Victoria! ¡No hay quien te pare!`
            : isBig
              ? '¡Súper combinación de 4+ regalos! ¡Lluvia dorada!'
              : `¡Combo ×${combo}! ¡Qué puntería navideña!`
        );
        confetti({
          particleCount: isBig ? 42 : 24,
          spread: 58,
          origin: { y: 0.55 },
          colors: EDITORIAL_CONFETTI,
        });
      } else {
        showFloatingPopup(`+${gained}`);
        setMonitoMood('excited');
        const cheers = [
          '¡Bien jugado! + puntos para tu colección.',
          '¡Qué bonito encajan esos regalos!',
          '¡Súper match navideño!',
          '¡Sigue así, chica linda!',
        ];
        setMonitoLine(cheers[Math.floor(Math.random() * cheers.length)]);
      }

      await sleep(250);
      if (!mountedRef.current) return;

      // Apply gravity & drop new gift sprites from above
      working = applyGravityAndRefill(working, matchedKeys);
      setBoard(working);
      await sleep(280);
      if (!mountedRef.current) return;

      const res = findMatches(working);
      matchedKeys = res.matchedKeys;
      maxRun = res.maxRun;
      combo += 1;
    }

    // Check if round finished (0 moves left)
    if (!isEndless && nextMoves <= 0) {
      setRoundFinished(true);
      setMonitoMood('celebrating');
      setMonitoLine(
        `¡Partida terminada con ${score + totalTurnPoints} puntos! ¿Jugamos otra o vamos a por los regalos?`
      );
      soundEngine.playPrizeFanfare();
      confetti({
        particleCount: 80,
        spread: 76,
        origin: { y: 0.5 },
        colors: EDITORIAL_CONFETTI,
      });
      setIsBusy(false);
      return;
    }

    // Ensure at least 1 valid move remains; auto-shuffle if deadlocked
    if (!hasAnyValidMove(working)) {
      setIsShuffling(true);
      setMonitoLine('¡Uy, sin movimientos! Barajando los regalos de nuevo…');
      await sleep(650);
      if (!mountedRef.current) return;
      setBoard(createInitialBoard());
      setIsShuffling(false);
    }

    setIsBusy(false);
  };

  const handleTileClick = (r: number, c: number) => {
    if (isBusy || roundFinished) return;
    soundEngine.unlock();

    if (!selected) {
      soundEngine.playSoftPop(680);
      setSelected({ r, c });
      return;
    }

    if (selected.r === r && selected.c === c) {
      setSelected(null);
      return;
    }

    const isAdjacent = Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1;
    if (isAdjacent) {
      void attemptSwap(selected, { r, c });
    } else {
      soundEngine.playSoftPop(680);
      setSelected({ r, c });
    }
  };

  const handlePointerDown = (e: React.PointerEvent, r: number, c: number) => {
    if (isBusy || roundFinished) return;
    dragStartRef.current = { r, c, x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current || isBusy || roundFinished) return;
    const { r, c, x, y } = dragStartRef.current;
    const dx = e.clientX - x;
    const dy = e.clientY - y;
    const threshold = 24;

    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    dragStartRef.current = null;
    let target: Coord | null = null;
    if (Math.abs(dx) > Math.abs(dy)) {
      target = dx > 0 ? { r, c: c + 1 } : { r, c: c - 1 };
    } else {
      target = dy > 0 ? { r: r + 1, c } : { r: r - 1, c };
    }

    if (
      target &&
      target.r >= 0 &&
      target.r < GRID_SIZE &&
      target.c >= 0 &&
      target.c < GRID_SIZE
    ) {
      void attemptSwap({ r, c }, target);
    }
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const earnedStars = score >= 2400 ? 3 : score >= 1300 ? 2 : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
      className="w-full max-w-4xl mx-auto flex flex-col items-center gap-4"
    >
      {/* Main Editorial Board Card */}
      <div className="stationery-double-border relative w-full p-5 sm:p-7">
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <CoquetteBow width={68} variant="blush" />
        </div>

        {/* Title Row */}
        <div className="text-center pt-1">
          <p className="font-micro text-[10px] text-[#2A5748]">
            ✦ Mini-Juego · Colección de Regalos ✦
          </p>
          <h2 className="mt-0.5 font-serif-editorial text-3xl sm:text-4xl font-medium text-gold-foil">
            Regalo Crush Navideño
          </h2>
          <OilPastelDivider className="mt-1.5 mb-4" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px] gap-6 items-center">
          {/* Left: 7x7 Sprite Match-3 Grid */}
          <div className="flex flex-col items-center">
            {/* Score / Moves / Best HUD */}
            <div className="w-full max-w-[440px] grid grid-cols-3 gap-2.5 mb-3.5">
              <div className="kraft-panel py-2 px-3 text-center">
                <p className="font-micro text-[9px] text-[#681326]">Puntos</p>
                <p className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#26201E] leading-none mt-0.5">
                  {score}
                </p>
              </div>
              <div className="kraft-panel py-2 px-3 text-center">
                <p className="font-micro text-[9px] text-[#2A5748]">Movimientos</p>
                <p className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#681326] leading-none mt-0.5 flex items-center justify-center">
                  {isEndless ? <InfinityIcon className="w-6 h-6 mt-0.5" /> : movesLeft}
                </p>
              </div>
              <div className="kraft-panel py-2 px-3 text-center">
                <p className="font-micro text-[9px] text-[#A67C2E]">Récord</p>
                <p className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#A67C2E] leading-none mt-0.5">
                  {bestScore}
                </p>
              </div>
            </div>

            {/* Tactile Board Container */}
            <div
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative w-full max-w-[440px] aspect-square bg-[#F1E8DC] border border-[#C69F4E] rounded-[3px] p-2 sm:p-2.5 select-none touch-none"
            >
              {/* Floating Combo / Score Popup */}
              <AnimatePresence>
                {comboText && (
                  <motion.div
                    key={comboText.id}
                    initial={{ opacity: 0, y: 12, scale: 0.8 }}
                    animate={{ opacity: 1, y: -16, scale: 1.06 }}
                    exit={{ opacity: 0, y: -32 }}
                    transition={{ duration: 0.45 }}
                    className="pointer-events-none absolute inset-x-0 top-1/3 z-30 flex flex-col items-center justify-center"
                  >
                    <span className="px-4 py-1 bg-[#681326] text-[#FAF7F2] border border-[#C69F4E] rounded-[2px] font-serif-editorial text-2xl font-semibold">
                      {comboText.text}
                    </span>
                    {comboText.subtext && (
                      <span className="mt-1 px-2.5 py-0.5 bg-[#FAF7F2] text-[#B81D24] border border-[#C69F4E] font-micro text-[9.5px]">
                        {comboText.subtext}
                      </span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Shuffling overlay */}
              {isShuffling && (
                <div className="absolute inset-0 z-30 bg-[#FAF7F2]/85 flex items-center justify-center">
                  <span className="px-4 py-2 bg-[#681326] text-[#FAF7F2] border border-[#C69F4E] font-micro text-[10.5px]">
                    ✦ Barajando regalos… ✦
                  </span>
                </div>
              )}

              {/* 7x7 Grid of Gift Sprites from regalos-spritesheet.png */}
              <div className="w-full h-full grid grid-cols-7 grid-rows-7 gap-1 sm:gap-1.5">
                {board.map((row, r) =>
                  row.map((tile, c) => {
                    const isSelected = selected?.r === r && selected?.c === c;
                    return (
                      <motion.button
                        key={tile.id}
                        layout
                        type="button"
                        initial={{ scale: 0.55, opacity: 0 }}
                        animate={
                          tile.matched
                            ? { scale: 1.25, opacity: 0 }
                            : isSelected
                              ? { scale: 1.09, opacity: 1 }
                              : { scale: 1, opacity: 1 }
                        }
                        transition={{
                          layout: { type: 'spring', stiffness: 390, damping: 28 },
                          duration: 0.22,
                        }}
                        onPointerDown={(e) => handlePointerDown(e, r, c)}
                        onClick={() => handleTileClick(r, c)}
                        aria-label={giftConfig.gifts[tile.type]?.title ?? 'Regalo'}
                        className={`relative w-full h-full rounded-[4px] flex items-center justify-center cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#F0B7C5]/55 ring-2 ring-[#681326]'
                            : 'bg-[#FAF7F2]/75 hover:bg-[#FAF7F2]'
                        }`}
                      >
                        {/* Sprite sliced directly from /assets/sprites/regalos-spritesheet.png */}
                        <span
                          className="block w-[92%] h-[92%] pointer-events-none"
                          style={{
                            backgroundImage: "url('./assets/sprites/regalos-spritesheet.png')",
                            backgroundSize: '600% 100%',
                            backgroundPosition: `${(tile.type / (NUM_TYPES - 1)) * 100}% 0%`,
                            backgroundRepeat: 'no-repeat',
                          }}
                        />
                      </motion.button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Noelito Companion + Gift Sprite Legend + Controls */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-full kraft-panel p-4 flex flex-col items-center text-center">
              <MonitoCharacter mood={monitoMood} size="sm" />
              <p className="mt-2 font-serif-editorial italic text-base leading-snug text-[#26201E]">
                “{monitoLine}”
              </p>
            </div>

            {/* 6 Gift Sprite Legend */}
            <div className="w-full bg-[#FAF7F2] border border-[#C69F4E]/60 rounded-[2px] p-3">
              <p className="font-micro text-[9px] text-[#681326] text-center mb-2">
                ✦ Tus 6 Sprites de Regalo ✦
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {giftConfig.gifts.map((g, idx) => (
                  <div
                    key={g.id}
                    className="flex items-center gap-1.5 px-1.5 py-1 bg-[#F1E8DC]/55 rounded-[2px]"
                  >
                    <span
                      className="w-6 h-6 shrink-0"
                      style={{
                        backgroundImage: "url('./assets/sprites/regalos-spritesheet.png')",
                        backgroundSize: '600% 100%',
                        backgroundPosition: `${(idx / (NUM_TYPES - 1)) * 100}% 0%`,
                        backgroundRepeat: 'no-repeat',
                      }}
                    />
                    <span className="font-micro text-[8.5px] tracking-[0.06em] text-[#26201E] truncate">
                      {g.wheelLabel}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Controls */}
            <div className="w-full space-y-2">
              <button
                type="button"
                onClick={() => resetGame(false)}
                className="ed-btn ed-btn-paper w-full py-2.5 inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar partida</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onStartExperience();
                }}
                className="ed-btn ed-btn-burgundy w-full py-2.5 inline-flex items-center justify-center gap-2"
              >
                <Gift className="w-3.5 h-3.5 text-[#E5C97B]" />
                <span>Ganar mis regalos</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playSoftPop(560);
                  onBackToMenu();
                }}
                className="w-full py-2 inline-flex items-center justify-center gap-1.5 font-micro text-[9.5px] text-[#7D6C62] hover:text-[#681326] cursor-pointer transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver al menú</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Round Complete Summary Modal */}
      <AnimatePresence>
        {roundFinished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26201E]/55 backdrop-blur-[3px]"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="stationery-double-border relative w-full max-w-md p-6 sm:p-8 text-center"
            >
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <CoquetteBow width={66} variant="blush" />
              </div>

              <p className="mt-2 font-micro text-[10px] text-[#2A5748]">
                ✦ ¡Partida Completada! ✦
              </p>
              <h3 className="mt-1 font-serif-editorial text-4xl font-medium text-gold-foil">
                {score} puntos
              </h3>

              {/* 1 to 3 Gold Stars Rating */}
              <div className="mt-3 flex items-center justify-center gap-3">
                {[1, 2, 3].map((star) => (
                  <FourPointStar
                    key={star}
                    size={star <= earnedStars ? 24 : 18}
                    color={star <= earnedStars ? '#C69F4E' : '#DFC7AD'}
                  />
                ))}
              </div>

              <p className="mt-3 font-serif-editorial italic text-lg text-[#5B4D47]">
                {earnedStars === 3
                  ? '¡Puntuación de maestra navideña! Récord digno de colección.'
                  : earnedStars === 2
                    ? '¡Muy buena partida! Casi rozas las tres estrellas doradas.'
                    : '¡Qué divertido! ¿Lo intentas una vez más para batir tu récord?'}
              </p>

              <OilPastelDivider className="my-4" />

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => resetGame(false)}
                  className="ed-btn ed-btn-pine w-full py-3 inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Jugar otra partida</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playButtonClick();
                    setIsEndless(true);
                    setRoundFinished(false);
                  }}
                  className="ed-btn ed-btn-paper w-full py-2.5 inline-flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#A67C2E]" />
                  <span>Seguir jugando sin límite</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playButtonClick();
                    onStartExperience();
                  }}
                  className="ed-btn ed-btn-burgundy w-full py-3 inline-flex items-center justify-center gap-2"
                >
                  <Gift className="w-3.5 h-3.5 text-[#E5C97B]" />
                  <span>Empezar experiencia para ganar regalos</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
