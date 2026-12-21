import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import type { GiftItem } from '../config/giftConfig';
import { soundEngine } from '../audio/soundEngine';
import { GiftPhotoFrame } from './GiftPhotoFrame';
import { OilPastelDivider } from './EditorialBackdrop';

interface AllPrizesShowcaseProps {
  gifts: GiftItem[];
  onClaimAll: () => void;
}

export const AllPrizesShowcase: React.FC<AllPrizesShowcaseProps> = ({
  gifts,
  onClaimAll,
}) => {
  const [selectedGift, setSelectedGift] = useState<GiftItem | null>(null);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="stationery-double-border w-full max-w-4xl mx-auto p-6 sm:p-8"
      >
        <div className="text-center mb-6">
          <p className="font-micro text-[10.5px] text-[#2A5748]">
            ✦ Colección de Favoritos · Ganadora Absoluta ✦
          </p>
          <h2 className="mt-1.5 font-serif-editorial text-3xl sm:text-4xl font-medium text-gold-foil">
            Todos tus regalos desbloqueados
          </h2>
          <p className="mt-1 font-serif-editorial italic text-base sm:text-lg text-[#5D4F49]">
            Toca cualquier marco para leer su dedicatoria en detalle
          </p>
          <OilPastelDivider className="mt-3" />
        </div>

        {/* Framed Editorial Collection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {gifts.map((gift, idx) => (
            <motion.div
              key={gift.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.3 }}
            >
              <GiftPhotoFrame
                gift={gift}
                variant="gallery"
                showCollectedTag
                onClick={() => {
                  soundEngine.playSoftPop(700);
                  setSelectedGift(gift);
                }}
              />
            </motion.div>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              soundEngine.playButtonClick();
              onClaimAll();
            }}
            className="ed-btn ed-btn-burgundy px-9 py-3.5 inline-flex items-center gap-2.5"
          >
            <span className="text-[#E5C97B]">✦</span>
            <span>Reclamar toda mi colección</span>
            <span className="text-[#E5C97B]">✦</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Lightbox to inspect any gift photo frame up close */}
      <AnimatePresence>
        {selectedGift && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedGift(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26201E]/55 backdrop-blur-[3px] overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md pt-6 my-auto"
            >
              <button
                type="button"
                aria-label="Cerrar detalle"
                onClick={() => {
                  soundEngine.playSoftPop(520);
                  setSelectedGift(null);
                }}
                className="absolute -top-2 right-0 z-30 w-9 h-9 rounded-full bg-[#FAF7F2] border border-[#C69F4E] text-[#681326] hover:bg-[#F0B7C5] flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>

              <GiftPhotoFrame gift={selectedGift} variant="hero" showCollectedTag />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
