import React from 'react';
import { motion } from 'framer-motion';
import type { GiftItem } from '../config/giftConfig';
import { soundEngine } from '../audio/soundEngine';
import { GiftPhotoFrame } from './GiftPhotoFrame';
import { OilPastelDivider } from './EditorialBackdrop';

interface PrizeRevealModalProps {
  gift: GiftItem;
  onContinue: () => void;
}

export const PrizeRevealModal: React.FC<PrizeRevealModalProps> = ({
  gift,
  onContinue,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26201E]/50 backdrop-blur-[3px] overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="stationery-double-border relative w-full max-w-md p-6 sm:p-7 text-center my-auto"
      >
        <p className="font-micro text-[10.5px] text-[#681326]">
          ✦ Primer Premio Desbloqueado ✦
        </p>
        <h2 className="mt-1 font-serif-editorial text-3xl font-medium text-gold-foil">
          ¡Tu primer tesoro!
        </h2>
        <OilPastelDivider className="my-2.5" />

        <div className="mt-6">
          <GiftPhotoFrame gift={gift} variant="hero" />
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            soundEngine.playButtonClick();
            onContinue();
          }}
          className="ed-btn ed-btn-burgundy mt-6 w-full py-3.5 inline-flex items-center justify-center gap-2"
        >
          <span className="text-[#E5C97B]">✦</span>
          <span>Guardar regalo y continuar</span>
        </motion.button>
      </motion.div>
    </motion.div>
  );
};
