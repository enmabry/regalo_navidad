import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { soundEngine, type VoiceMood } from '../audio/soundEngine';
import { FourPointStar } from './EditorialBackdrop';

export interface DialogueAction {
  label: string;
  onClick: () => void;
  variant?: 'burgundy' | 'pine' | 'blush' | 'paper';
}

interface DialogueBoxProps {
  speakerName: string;
  text: string;
  mood: VoiceMood;
  onSpeakingChange?: (speaking: boolean) => void;
  onContinue?: () => void;
  continueLabel?: string;
  actions?: DialogueAction[];
  dialogueKey?: string | number;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  speakerName,
  text,
  mood,
  onSpeakingChange,
  onContinue,
  continueLabel,
  actions,
  dialogueKey,
}) => {
  const [displayedCount, setDisplayedCount] = useState(0);
  const isFinished = displayedCount >= text.length;
  const onSpeakingRef = useRef(onSpeakingChange);
  onSpeakingRef.current = onSpeakingChange;

  useEffect(() => {
    setDisplayedCount(0);
    onSpeakingRef.current?.(true);

    let index = 0;
    const speedMs = mood === 'panicked' ? 20 : 28;

    const timer = window.setInterval(() => {
      index += 1;
      setDisplayedCount(index);

      const currentChar = text[index - 1];
      if (currentChar && index % 2 === 1) {
        soundEngine.playAnimaleseChar(currentChar, mood);
      }

      if (index >= text.length) {
        window.clearInterval(timer);
        onSpeakingRef.current?.(false);
      }
    }, speedMs);

    return () => {
      window.clearInterval(timer);
      onSpeakingRef.current?.(false);
    };
  }, [text, mood, dialogueKey]);

  const handleBoxClick = () => {
    soundEngine.unlock();
    if (!isFinished) {
      setDisplayedCount(text.length);
      onSpeakingRef.current?.(false);
      return;
    }
    if (onContinue && (!actions || actions.length === 0)) {
      soundEngine.playDialogueAdvance();
      onContinue();
    }
  };

  return (
    <motion.div
      key={dialogueKey ?? text}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      className="relative w-full max-w-2xl mx-auto"
    >
      {/* Velvet Burgundy Editorial Nameplate Tab */}
      <div className="absolute -top-3.5 left-5 z-10">
        <span className="inline-flex items-center gap-2 px-4 py-1 bg-[#681326] text-[#FAF7F2] border border-[#C69F4E] rounded-[2px] font-micro text-[10.5px]">
          <FourPointStar size={9} color="#E5C97B" />
          <span>{speakerName}</span>
          <FourPointStar size={9} color="#E5C97B" />
        </span>
      </div>

      {/* Main Cotton-Linen Stationery Dialogue Box */}
      <div
        onClick={handleBoxClick}
        role={onContinue && !actions?.length ? 'button' : undefined}
        tabIndex={onContinue && !actions?.length ? 0 : undefined}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && onContinue && !actions?.length) {
            e.preventDefault();
            handleBoxClick();
          }
        }}
        className={`stationery-double-border relative px-6 sm:px-8 pt-7 pb-6 ${
          onContinue && !actions?.length ? 'cursor-pointer' : ''
        }`}
      >
        {/* Subtle gold corner rivets */}
        <span className="absolute top-2.5 right-3 w-1 h-1 rounded-full bg-[#C69F4E]" />
        <span className="absolute bottom-2.5 left-3 w-1 h-1 rounded-full bg-[#C69F4E]" />

        <p className="font-serif-editorial text-[1.28rem] sm:text-[1.45rem] leading-snug font-medium text-[#26201E] min-h-[2.2rem]">
          {text.slice(0, displayedCount)}
          {!isFinished && (
            <span className="inline-block w-[2px] h-5 ml-1 align-middle bg-[#C69F4E] animate-pulse" />
          )}
        </p>

        {/* Action buttons — immediately visible & responsive */}
        {actions && actions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-4 pt-4 border-t border-[#C69F4E]/30 flex flex-wrap items-center justify-end gap-2.5"
          >
            {actions.map((action, idx) => {
              const variantClass =
                action.variant === 'pine'
                  ? 'ed-btn-pine'
                  : action.variant === 'blush'
                    ? 'ed-btn-blush'
                    : action.variant === 'paper'
                      ? 'ed-btn-paper'
                      : 'ed-btn-burgundy';
              return (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.unlock();
                    soundEngine.playButtonClick();
                    action.onClick();
                  }}
                  className={`ed-btn ${variantClass} px-5 py-2.5 inline-flex items-center gap-2`}
                >
                  <span>{action.label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {/* Classic delicate gold continue caret */}
        {onContinue && (!actions || actions.length === 0) && isFinished && (
          <div className="mt-2 flex items-center justify-end gap-2">
            {continueLabel && (
              <span className="font-micro text-[10px] text-[#8A7562]">
                {continueLabel}
              </span>
            )}
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut' }}
              className="text-[#C69F4E] text-xs"
            >
              ▼
            </motion.span>
          </div>
        )}
      </div>
    </motion.div>
  );
};
