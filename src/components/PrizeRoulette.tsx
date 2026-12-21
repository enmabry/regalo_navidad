import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import type { GiftItem } from '../config/giftConfig';
import { soundEngine } from '../audio/soundEngine';

interface PrizeRouletteProps {
  gifts: GiftItem[];
  targetGiftIndex: number;
  mode: 'normal' | 'turbo';
  canSpin: boolean;
  onSpinStart?: () => void;
  onNormalSpinComplete: (gift: GiftItem) => void;
  onTurboPanic?: () => void;
  onTurboComplete: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeWedge(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`,
    'Z',
  ].join(' ');
}

const EDITORIAL_CONFETTI_COLORS = [
  '#681326',
  '#B81D24',
  '#F0B7C5',
  '#C69F4E',
  '#2A5748',
  '#DFC7AD',
];

export const PrizeRoulette: React.FC<PrizeRouletteProps> = ({
  gifts,
  targetGiftIndex,
  mode,
  canSpin,
  onSpinStart,
  onNormalSpinComplete,
  onTurboPanic,
  onTurboComplete,
}) => {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [turboLevel, setTurboLevel] = useState(0);
  const [pointerKick, setPointerKick] = useState(0);

  const rotationRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const pointerTimeoutRef = useRef<number | null>(null);

  const wedgeCount = Math.max(gifts.length, 1);
  const wedgeAngle = 360 / wedgeCount;

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (pointerTimeoutRef.current !== null) clearTimeout(pointerTimeoutRef.current);
    };
  }, []);

  const triggerPointerTick = (speedRatio: number) => {
    soundEngine.playWheelTick(speedRatio);
    setPointerKick((prev) => (prev === 0 ? -22 : prev === -22 ? -19 : -22));
    if (pointerTimeoutRef.current !== null) {
      window.clearTimeout(pointerTimeoutRef.current);
    }
    pointerTimeoutRef.current = window.setTimeout(() => {
      setPointerKick(0);
    }, 65);
  };

  const handleSpin = () => {
    if (!canSpin || isSpinning) return;
    soundEngine.unlock();
    soundEngine.playButtonClick();
    setIsSpinning(true);
    onSpinStart?.();

    const startRotation = rotationRef.current;

    if (mode === 'normal') {
      const safeIndex = ((targetGiftIndex % wedgeCount) + wedgeCount) % wedgeCount;
      const centerOfTargetWedge = safeIndex * wedgeAngle + wedgeAngle / 2;
      const desiredMod = (360 - centerOfTargetWedge + 360) % 360;
      const currentMod = ((startRotation % 360) + 360) % 360;
      const deltaMod = (desiredMod - currentMod + 360) % 360;
      const fullSpins = 6 * 360;
      const tinyNaturalOffset = (Math.random() - 0.5) * wedgeAngle * 0.34;
      const totalDelta = fullSpins + deltaMod + tinyNaturalOffset;

      const duration = 4600;
      const startTime = performance.now();
      let lastTickIndex = Math.floor(startRotation / wedgeAngle);

      const animateNormal = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        const currentRot = startRotation + totalDelta * eased;

        rotationRef.current = currentRot;
        setRotation(currentRot);

        const currentTickIndex = Math.floor(currentRot / wedgeAngle);
        if (currentTickIndex > lastTickIndex) {
          lastTickIndex = currentTickIndex;
          triggerPointerTick(Math.max(0.05, 1 - t) * 0.58);
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(animateNormal);
        } else {
          setIsSpinning(false);
          soundEngine.playPrizeFanfare();
          confetti({
            particleCount: 80,
            spread: 68,
            origin: { y: 0.54 },
            colors: EDITORIAL_CONFETTI_COLORS,
          });
          onNormalSpinComplete(gifts[safeIndex]);
        }
      };

      rafRef.current = requestAnimationFrame(animateNormal);
    } else {
      // TURBO OVERDRIVE MODE (Attempt #2)
      const duration = 3850;
      const startTime = performance.now();
      let lastTickTime = 0;
      let panicTriggered = false;
      let currentRot = startRotation;
      let lastFrame = startTime;

      const animateTurbo = (now: number) => {
        const dt = Math.min((now - lastFrame) / 1000, 0.05);
        lastFrame = now;
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);

        const speedDegPerSec = 260 + Math.pow(t, 2.2) * 2650;
        currentRot += speedDegPerSec * dt;

        rotationRef.current = currentRot;
        setRotation(currentRot);
        setTurboLevel(t);

        if (t > 0.32 && !panicTriggered) {
          panicTriggered = true;
          onTurboPanic?.();
        }

        const minTickGap = Math.max(42, 145 - t * 105);
        if (now - lastTickTime >= minTickGap) {
          lastTickTime = now;
          triggerPointerTick(Math.min(1, 0.25 + t * 0.85));
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(animateTurbo);
        } else {
          setIsSpinning(false);
          setTurboLevel(0);
          soundEngine.playGrandFinaleFanfare();

          confetti({
            particleCount: 115,
            spread: 92,
            origin: { y: 0.5 },
            colors: EDITORIAL_CONFETTI_COLORS,
          });
          window.setTimeout(() => {
            confetti({
              particleCount: 75,
              angle: 60,
              spread: 65,
              origin: { x: 0.1, y: 0.6 },
              colors: EDITORIAL_CONFETTI_COLORS,
            });
            confetti({
              particleCount: 75,
              angle: 120,
              spread: 65,
              origin: { x: 0.9, y: 0.6 },
              colors: EDITORIAL_CONFETTI_COLORS,
            });
          }, 260);

          onTurboComplete();
        }
      };

      rafRef.current = requestAnimationFrame(animateTurbo);
    }
  };

  const shakeX =
    turboLevel > 0.25 ? Math.sin(rotation * 0.4) * turboLevel * 5 : 0;
  const shakeY =
    turboLevel > 0.25 ? Math.cos(rotation * 0.5) * turboLevel * 4.5 : 0;

  return (
    <div className="flex flex-col items-center justify-center select-none">
      {/* Heirloom Ceramic & Brass Gold Roulette Frame */}
      <div
        className="relative w-[290px] h-[290px] sm:w-[356px] sm:h-[356px] flex items-center justify-center"
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        {/* Subtle Gold Foil Turbo Shimmer Ring */}
        {turboLevel > 0.2 && (
          <motion.div
            className="absolute -inset-3 rounded-full border border-dashed border-[#C69F4E] pointer-events-none"
            style={{ opacity: Math.min(0.9, turboLevel) }}
            animate={{ rotate: -360 }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          />
        )}

        {/* Burgundy & Gold Editorial Pointer Needle at 12 o'clock */}
        <div
          className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 origin-top transition-transform duration-75"
          style={{
            transform: `translateX(-50%) rotate(${pointerKick}deg)`,
          }}
        >
          <svg width="38" height="48" viewBox="0 0 38 48">
            <path
              d="M 19 45 L 5 14 C 3 8, 7 3, 13 3 L 25 3 C 31 3, 35 8, 33 14 Z"
              fill="#681326"
              stroke="#C69F4E"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="19" cy="14" r="4.5" fill="#F0B7C5" stroke="#C69F4E" strokeWidth="1.2" />
          </svg>
        </div>

        {/* Double Cotton-Paper & Gold Foil Bezel (round jewelry-box form) */}
        <div className="relative w-full h-full rounded-full p-2.5 bg-[#F1E8DC] border border-[#C69F4E] shadow-[0_6px_24px_rgba(38,32,30,0.08)]">
          <div className="relative w-full h-full rounded-full p-1 bg-[#FAF7F2] border border-[#681326]/20">
            <svg
              viewBox="0 0 360 360"
              className="w-full h-full overflow-visible"
              style={{
                transform: `rotate(${rotation}deg)`,
                filter:
                  turboLevel > 0.55
                    ? `blur(${((turboLevel - 0.55) * 2.8).toFixed(1)}px)`
                    : 'none',
              }}
            >
              {gifts.map((gift, idx) => {
                const startAngle = idx * wedgeAngle;
                const endAngle = (idx + 1) * wedgeAngle;
                const midAngle = startAngle + wedgeAngle / 2;
                const textPos = polarToCartesian(180, 180, 108, midAngle);
                const symPos = polarToCartesian(180, 180, 142, midAngle);
                const rimDotPos = polarToCartesian(180, 180, 166, startAngle);

                return (
                  <g key={gift.id}>
                    <path
                      d={describeWedge(180, 180, 174, startAngle, endAngle)}
                      fill={gift.wheelColor}
                      stroke="#C69F4E"
                      strokeWidth="1.6"
                    />
                    {/* Gold foil stud dot along outer rim */}
                    <circle
                      cx={rimDotPos.x}
                      cy={rimDotPos.y}
                      r="3.2"
                      fill="#E5C97B"
                      stroke="#9B7325"
                      strokeWidth="0.9"
                    />
                    {/* Minimalist symbol */}
                    <text
                      x={symPos.x}
                      y={symPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="14"
                      fill={gift.wheelColor === '#FAF7F2' ? '#C69F4E' : gift.textColor}
                      opacity="0.9"
                      transform={`rotate(${midAngle}, ${symPos.x}, ${symPos.y})`}
                    >
                      {gift.symbol}
                    </text>
                    {/* Editorial tracked wedge label */}
                    <text
                      x={textPos.x}
                      y={textPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontFamily="'Plus Jakarta Sans', sans-serif"
                      fontWeight="600"
                      fontSize="10.5"
                      letterSpacing="0.1em"
                      fill={gift.textColor}
                      transform={`rotate(${midAngle}, ${textPos.x}, ${textPos.y})`}
                    >
                      {gift.wheelLabel.toUpperCase()}
                    </text>
                  </g>
                );
              })}

              {/* Delicate inner concentric hairline gold circle */}
              <circle
                cx="180"
                cy="180"
                r="174"
                fill="none"
                stroke="#C69F4E"
                strokeWidth="2"
              />
            </svg>

            {/* Round Velvet Jewelry-Box Medallion Hub Button */}
            <motion.button
              type="button"
              disabled={!canSpin || isSpinning}
              onClick={handleSpin}
              whileHover={canSpin && !isSpinning ? { scale: 1.06 } : undefined}
              whileTap={canSpin && !isSpinning ? { scale: 0.94 } : undefined}
              aria-label="Girar la ruleta"
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[78px] h-[78px] sm:w-[86px] sm:h-[86px] rounded-full border-2 border-[#C69F4E] flex flex-col items-center justify-center z-20 transition-colors ${
                canSpin && !isSpinning
                  ? 'bg-[#681326] hover:bg-[#B81D24] text-[#FAF7F2] cursor-pointer shadow-[0_3px_12px_rgba(104,19,38,0.28)]'
                  : 'bg-[#F1E8DC] text-[#8E7B6A] cursor-default'
              }`}
            >
              <span className="text-[#E5C97B] text-xs leading-none mb-0.5">✦</span>
              <span className="font-micro text-[9.5px] tracking-[0.18em]">
                {isSpinning ? (turboLevel > 0.3 ? 'TURBO' : '···') : 'GIRAR'}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Turbo speed editorial banner */}
        {turboLevel > 0.3 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute -bottom-3 px-4 py-1 bg-[#B81D24] text-[#FAF7F2] border border-[#C69F4E] rounded-[2px] font-micro text-[10px] z-30"
          >
            ✦ Velocidad Fuera de Control ✦
          </motion.div>
        )}
      </div>

      {/* Main CTA Button below wheel */}
      <div className="mt-6 h-12 flex items-center justify-center">
        {canSpin && !isSpinning && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSpin}
            className={`ed-btn ${
              mode === 'turbo' ? 'ed-btn-burgundy' : 'ed-btn-burgundy'
            } px-8 py-3.5 inline-flex items-center gap-2.5`}
          >
            <span className="text-[#E5C97B]">✦</span>
            <span>
              {mode === 'turbo' ? 'Girar mi segundo intento' : 'Girar la ruleta'}
            </span>
            <span className="text-[#E5C97B]">✦</span>
          </motion.button>
        )}
      </div>
    </div>
  );
};
