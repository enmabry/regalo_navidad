import React from 'react';
import { motion } from 'framer-motion';
import type { GiftItem } from '../config/giftConfig';
import { CoquetteBow, FourPointStar } from './EditorialBackdrop';

interface GiftPhotoFrameProps {
  gift: GiftItem;
  variant?: 'hero' | 'gallery';
  onClick?: () => void;
  showCollectedTag?: boolean;
}

export const GiftPhotoFrame: React.FC<GiftPhotoFrameProps> = ({
  gift,
  variant = 'gallery',
  onClick,
  showCollectedTag = false,
}) => {
  const isHero = variant === 'hero';

  return (
    <motion.div
      onClick={onClick}
      whileHover={onClick ? { y: -3 } : undefined}
      className={`relative bg-[#F1E8DC] border border-[#C69F4E] rounded-[3px] ${
        isHero ? 'p-3.5 sm:p-4' : 'p-2.5'
      } ${onClick ? 'cursor-pointer group' : ''}`}
    >
      {/* Coquette minimalist velvet/blush bow perched on top edge of frame */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-20 pointer-events-none ${
          isHero ? '-top-5' : '-top-3.5'
        }`}
      >
        <CoquetteBow width={isHero ? 74 : 52} variant="blush" />
      </div>

      {/* Tiny 4-point gold stars in all four frame corners */}
      <FourPointStar size={isHero ? 11 : 9} className="absolute -top-1.5 -left-1.5 z-10" />
      <FourPointStar size={isHero ? 11 : 9} className="absolute -top-1.5 -right-1.5 z-10" />
      <FourPointStar size={isHero ? 11 : 9} className="absolute -bottom-1.5 -left-1.5 z-10" />
      <FourPointStar size={isHero ? 11 : 9} className="absolute -bottom-1.5 -right-1.5 z-10" />

      {/* Cotton-linen inner passe-partout mat */}
      <div
        className={`bg-[#FAF7F2] border border-[#681326]/15 rounded-[2px] flex flex-col h-full ${
          isHero ? 'p-3.5 sm:p-4 pt-5' : 'p-2.5 pt-3.5'
        }`}
      >
        {/* Photo window with hairline gold inset border */}
        <div
          className={`relative w-full overflow-hidden border border-[#C69F4E]/80 bg-[#F1E8DC] rounded-[2px] ${
            isHero ? 'aspect-[4/3]' : 'aspect-square'
          }`}
        >
          <img
            src={gift.image}
            alt={gift.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />

          {/* Subtle warm paper vignette inside photo edge */}
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#FAF7F2]/35" />

          {showCollectedTag && (
            <span className="absolute top-2 right-2 px-2 py-0.5 bg-[#2A5748] text-[#FAF7F2] border border-[#C69F4E] font-micro text-[9px] rounded-[2px]">
              ✓ Tuyo
            </span>
          )}
        </div>

        {/* Editorial Caption Plate */}
        <div className={`text-center flex-1 flex flex-col justify-between ${isHero ? 'mt-4' : 'mt-3'}`}>
          <div>
            <p className="font-micro text-[9.5px] sm:text-[10px] text-[#681326]/85">
              {gift.editionNumber} · {gift.categoryLabel}
            </p>
            <h3
              className={`font-serif-editorial font-semibold text-[#26201E] leading-tight ${
                isHero ? 'text-2xl sm:text-3xl mt-1' : 'text-lg sm:text-xl mt-0.5'
              }`}
            >
              {gift.title}
            </h3>
            <p
              className={`font-serif-editorial italic text-[#554742] leading-snug ${
                isHero
                  ? 'text-[1.08rem] sm:text-[1.18rem] mt-2 px-1'
                  : 'text-[0.94rem] mt-1.5 line-clamp-3'
              }`}
            >
              “{gift.subtitle}”
            </p>
          </div>

          {onClick && !isHero && (
            <p className="mt-2.5 pt-2 border-t border-[#C69F4E]/30 font-micro text-[9px] text-[#B48935] group-hover:text-[#681326] transition-colors">
              Ver detalle ✦
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};
