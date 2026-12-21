import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Send, Check } from 'lucide-react';
import type { DeliveryButtonOption } from '../config/giftConfig';
import { soundEngine } from '../audio/soundEngine';
import { CoquetteBow, FourPointStar, OilPastelDivider } from './EditorialBackdrop';

interface AddressStepCardProps {
  deliveryButtons: DeliveryButtonOption[];
  savedAddress: string;
  onSelectDeliveryOption: (option: DeliveryButtonOption) => void;
  onPlotTwistRevealed: () => void;
  onProceedToFinale: () => void;
}

export const AddressStepCard: React.FC<AddressStepCardProps> = ({
  deliveryButtons,
  savedAddress,
  onSelectDeliveryOption,
  onPlotTwistRevealed,
  onProceedToFinale,
}) => {
  const [selectedId, setSelectedId] = useState<string>(deliveryButtons[0]?.id ?? 'casa');
  const [addressInput, setAddressInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [phase, setPhase] = useState<'form' | 'sending' | 'revealed'>('form');

  const handleOptionClick = (opt: DeliveryButtonOption) => {
    soundEngine.playSoftPop(700);
    setSelectedId(opt.id);
    onSelectDeliveryOption(opt);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressInput.trim()) {
      soundEngine.playCheekyBoing(1);
      setErrorMsg('Escribe primero una dirección para que el correo postal pueda continuar.');
      return;
    }

    setErrorMsg('');
    soundEngine.playMailSent();
    setPhase('sending');

    window.setTimeout(() => {
      setPhase('revealed');
      soundEngine.playPlotTwist();
      onPlotTwistRevealed();
    }, 1250);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
      className="stationery-double-border relative w-full max-w-xl mx-auto p-6 sm:p-8"
    >
      <div className="absolute -top-4 left-1/2 -translate-x-1/2">
        <CoquetteBow width={64} variant="blush" />
      </div>

      <AnimatePresence mode="wait">
        {phase === 'form' && (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-5 pt-2"
          >
            <div className="text-center">
              <p className="font-micro text-[10.5px] text-[#2A5748]">
                ✦ Servicio Postal Navideño ✦
              </p>
              <h2 className="mt-1 font-serif-editorial text-3xl sm:text-4xl font-medium text-[#26201E]">
                ¿A dónde enviamos tu premio?
              </h2>
              <OilPastelDivider className="mt-2" />
            </div>

            {/* Los 3 botoncitos editoriales */}
            <div>
              <p className="font-micro text-[10px] text-[#7D6C62] mb-2.5 text-center">
                Selecciona una modalidad de entrega
              </p>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {deliveryButtons.map((btn) => {
                  const isSelected = selectedId === btn.id;
                  return (
                    <motion.button
                      key={btn.id}
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleOptionClick(btn)}
                      className={`relative rounded-[2px] px-2.5 py-3.5 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-[#681326] border-[#C69F4E] text-[#FAF7F2]'
                          : 'bg-[#F1E8DC]/75 border-[#C69F4E]/60 text-[#26201E] hover:border-[#681326]'
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#F0B7C5] text-[#681326] border border-[#681326] flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[2.5]" />
                        </span>
                      )}
                      <FourPointStar
                        size={10}
                        color={isSelected ? '#E5C97B' : '#C69F4E'}
                      />
                      <span className="font-serif-editorial font-semibold text-base sm:text-lg leading-tight text-center">
                        {btn.label}
                      </span>
                      <span
                        className={`font-micro text-[8.5px] tracking-[0.12em] text-center ${
                          isSelected ? 'text-[#F0B7C5]' : 'text-[#7D6C62]'
                        }`}
                      >
                        {btn.sublabel}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Address Field */}
            <div>
              <label
                htmlFor="delivery-address"
                className="block font-micro text-[10px] text-[#681326] mb-2"
              >
                Tu dirección de entrega
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#681326]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="delivery-address"
                  type="text"
                  value={addressInput}
                  onChange={(e) => {
                    setAddressInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Escribe aquí tu calle, número, piso…"
                  className="w-full pl-10 pr-4 py-3 rounded-[2px] bg-[#FAF7F2] border border-[#C69F4E] text-[#26201E] font-serif-editorial text-lg placeholder:text-[#A39286] placeholder:italic focus:outline-none focus:border-[#681326] focus:bg-white transition"
                />
              </div>
              {errorMsg && (
                <p className="mt-2 font-serif-editorial italic text-sm text-[#B81D24]">
                  {errorMsg}
                </p>
              )}
            </div>

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="ed-btn ed-btn-burgundy w-full py-3.5 inline-flex items-center justify-center gap-2.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Enviar dirección</span>
            </motion.button>
          </motion.form>
        )}

        {phase === 'sending' && (
          <motion.div
            key="sending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-12 flex flex-col items-center justify-center text-center gap-4"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              className="w-14 h-14 rounded-full border border-[#C69F4E] bg-[#F1E8DC] flex items-center justify-center"
            >
              <FourPointStar size={22} color="#681326" />
            </motion.div>
            <p className="font-micro text-[10.5px] text-[#681326]">
              Verificando registro postal…
            </p>
            <p className="font-serif-editorial italic text-xl text-[#5D4F49]">
              Comprobando tu dirección en nuestro libro secreto
            </p>
          </motion.div>
        )}

        {phase === 'revealed' && (
          <motion.div
            key="revealed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-center space-y-5 pt-2"
          >
            {/* Pine-green official delivery seal */}
            <motion.div
              initial={{ scale: 1.4, rotate: -10, opacity: 0 }}
              animate={{ scale: 1, rotate: -2, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#2A5748] text-[#FAF7F2] border border-[#C69F4E] rounded-[2px] font-micro text-[10px]"
            >
              <Check className="w-3.5 h-3.5 text-[#E5C97B]" />
              <span>Envío ya realizado</span>
            </motion.div>

            <h3 className="font-serif-editorial text-3xl sm:text-4xl font-medium text-[#26201E] leading-tight">
              En realidad no necesitamos tu dirección…
              <span className="block italic text-[#681326] mt-1">
                ¡ya lo hemos enviado a tu casa!
              </span>
            </h3>

            <OilPastelDivider />

            {/* Kraft Saved Address Card */}
            <div className="kraft-panel p-4 sm:p-5 text-left flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#681326] border border-[#C69F4E] text-[#FAF7F2] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-[#E5C97B]" />
              </div>
              <div>
                <p className="font-micro text-[9.5px] text-[#2A5748]">
                  Destino guardado en el archivo secreto
                </p>
                <p className="mt-1 font-serif-editorial text-xl font-semibold text-[#26201E]">
                  {savedAddress}
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                soundEngine.playButtonClick();
                onProceedToFinale();
              }}
              className="ed-btn ed-btn-pine w-full py-3.5 inline-flex items-center justify-center gap-2.5"
            >
              <span className="text-[#E5C97B]">✦</span>
              <span>Ver mi mapa y mi factura de entrega</span>
              <span className="text-[#E5C97B]">✦</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
