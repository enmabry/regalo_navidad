import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Printer,
  Download,
  FileText,
  X,
  RotateCcw,
  AlertTriangle,
  Eye,
  BellRing,
} from 'lucide-react';
import { giftConfig } from '../config/giftConfig';
import { soundEngine } from '../audio/soundEngine';
import { CoquetteBow, OilPastelDivider } from './EditorialBackdrop';

interface FinaleSectionProps {
  onReplay: () => void;
  onInvoiceOpened?: () => void;
}

export const FinaleSection: React.FC<FinaleSectionProps> = ({
  onReplay,
  onInvoiceOpened,
}) => {
  const [activeModal, setActiveModal] = useState<'none' | 'map' | 'invoice'>('none');
  const [noticeIndex, setNoticeIndex] = useState(0);
  const [invoicePrinted, setInvoicePrinted] = useState(false);

  // Rotate insistent "IMPORTANTE: Tienes que imprimir la factura" notices continuously!
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNoticeIndex((prev) => (prev + 1) % giftConfig.invoiceUrgentNotices.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  const handleOpenMapPdf = () => {
    soundEngine.playButtonClick();
    window.open(giftConfig.houseMap.pdfUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadMapPdf = () => {
    soundEngine.playPrizeFanfare();
    const link = document.createElement('a');
    link.href = giftConfig.houseMap.pdfUrl;
    link.download = 'Mapa-del-Tesoro-Navidad.pdf';
    link.click();
  };

  const handlePrintInvoicePdf = () => {
    soundEngine.playPrizeFanfare();
    setInvoicePrinted(true);
    onInvoiceOpened?.();
    window.open(giftConfig.letter.pdfUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadInvoicePdf = () => {
    soundEngine.playPrizeFanfare();
    setInvoicePrinted(true);
    onInvoiceOpened?.();
    const link = document.createElement('a');
    link.href = giftConfig.letter.pdfUrl;
    link.download = 'Factura-Oficial-Navidad-A5.pdf';
    link.click();
  };

  const handlePreviewInvoice = () => {
    soundEngine.playPrizeFanfare();
    setInvoicePrinted(true);
    onInvoiceOpened?.();
    setActiveModal('invoice');
  };

  return (
    <>
      {/* Persistent Comedic Urgent Alert Ticker ("TIENES QUE IMPRIMIR LA FACTURA") */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl mx-auto bg-[#B81D24] text-[#FAF7F2] border border-[#C69F4E] rounded-[2px] px-4 py-2.5 flex items-center justify-center gap-2.5 text-center"
      >
        <motion.span
          animate={{ rotate: [-10, 10, -10] }}
          transition={{ duration: 0.9, repeat: Infinity }}
          className="shrink-0 text-[#E5C97B]"
        >
          <BellRing className="w-4 h-4" />
        </motion.span>
        <AnimatePresence mode="wait">
          <motion.p
            key={noticeIndex}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="font-micro text-[10px] sm:text-[10.5px] tracking-[0.13em] leading-snug"
          >
            {giftConfig.invoiceUrgentNotices[noticeIndex]}
          </motion.p>
        </AnimatePresence>
      </motion.div>

      {/* Main Editorial Finale Announcement Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="stationery-double-border relative w-full max-w-3xl mx-auto p-6 sm:p-9 text-center"
      >
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <CoquetteBow width={72} variant="blush" />
        </div>

        <p className="mt-2 font-micro text-[10.5px] text-[#2A5748]">
          ✦ Colección de Navidad · Entrega Completada ✦
        </p>

        <h2 className="mt-2 font-serif-editorial text-3xl sm:text-5xl font-medium text-gold-foil leading-tight">
          Gracias por participar, imprime tu mapa
        </h2>
        <p className="mt-2 font-serif-editorial italic text-lg sm:text-xl text-[#5B4D47] max-w-xl mx-auto">
          Tus seis regalos ya te esperan en casa. Imprime el plano del tesoro y —muy importante—
          <strong className="not-italic font-semibold text-[#681326]">
            {' '}
            tienes que imprimir la factura obligatoria
          </strong>
          .
        </p>
        <OilPastelDivider className="mt-3 mb-6" />

        {/* Two Tactile Editorial Stationery Action Cards: Mapa + FACTURA OBLIGATORIA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-left">
          {/* Card 1: Real House Map + Print-Ready PDF */}
          <motion.div
            whileHover={{ y: -2 }}
            className="kraft-panel p-4 sm:p-5 flex flex-col justify-between"
          >
            <div>
              <div
                onClick={() => {
                  soundEngine.playSoftPop(680);
                  setActiveModal('map');
                }}
                className="relative aspect-[16/10] w-full bg-[#FFFFFF] border border-[#C69F4E] rounded-[2px] p-3 mb-4 cursor-pointer overflow-hidden group"
              >
                <img
                  src={giftConfig.houseMap.image}
                  alt={giftConfig.houseMap.title}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#2A5748] text-[#FAF7F2] border border-[#C69F4E] font-micro text-[9px] rounded-[2px]">
                  PDF A4 · Imprimir
                </span>
              </div>

              <p className="font-micro text-[9.5px] text-[#2A5748]">
                Plano Oficial de Casa
              </p>
              <h3 className="mt-0.5 font-serif-editorial text-2xl font-semibold text-[#26201E]">
                {giftConfig.houseMap.title}
              </h3>
              <p className="mt-1 font-serif-editorial italic text-base text-[#5B4D47]">
                {giftConfig.houseMap.subtitle}
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  soundEngine.playButtonClick();
                  setActiveModal('map');
                }}
                className="ed-btn ed-btn-pine w-full py-3 inline-flex items-center justify-center gap-2"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir tu mapa (PDF)</span>
              </motion.button>

              <button
                type="button"
                onClick={handleDownloadMapPdf}
                className="ed-btn ed-btn-paper w-full py-2.5 inline-flex items-center justify-center gap-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar mapa en PDF</span>
              </button>
            </div>
          </motion.div>

          {/* Card 2: IMPRIMIR FACTURA (Comedic urgent disguise -> reveals Ex-Libris Solstice Letter!) */}
          <motion.div
            whileHover={{ y: -2 }}
            className="relative bg-[#FAF7F2] border-2 border-[#B81D24] rounded-[3px] p-4 sm:p-5 flex flex-col justify-between"
          >
            {/* Pulsing "OBLIGATORIO IMPRIMIR" corner ribbon tag */}
            <motion.span
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute -top-3 right-3 px-2.5 py-0.5 bg-[#B81D24] text-[#FAF7F2] border border-[#C69F4E] font-micro text-[9px] rounded-[2px] inline-flex items-center gap-1"
            >
              <AlertTriangle className="w-3 h-3 text-[#E5C97B]" />
              <span>¡Importante! Imprimir</span>
            </motion.span>

            <div>
              {/* Hilarious faux-official Invoice thumbnail (does NOT spoil the letter until opened/printed!) */}
              <div
                onClick={handlePreviewInvoice}
                className="relative aspect-[16/10] w-full bg-[#FFFFFF] border border-[#C69F4E] rounded-[2px] mb-4 flex flex-col justify-between p-3.5 cursor-pointer group overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-[#C69F4E]/50 pb-1.5">
                  <span className="font-micro text-[8.5px] text-[#681326]">
                    {giftConfig.letter.invoiceCode}
                  </span>
                  <span className="font-micro text-[8px] px-1.5 py-0.5 bg-[#F0B7C5]/50 text-[#681326] border border-[#681326]/25">
                    TRÁMITE OBLIGATORIO
                  </span>
                </div>

                <div className="my-auto text-center space-y-1">
                  <p className="font-serif-editorial text-xl font-semibold text-[#26201E]">
                    Factura Oficial de Regalos
                  </p>
                  <p className="font-micro text-[8.5px] text-[#7D6C62]">
                    Titular: {giftConfig.recipientName} · Importe: 0,00 €
                  </p>
                  <div className="inline-block mt-1 px-2.5 py-0.5 border border-dashed border-[#B81D24] text-[#B81D24] font-micro text-[8.5px] -rotate-2">
                    IMPRESIÓN REQUERIDA EN PAPEL
                  </div>
                </div>

                <div className="border-t border-[#C69F4E]/40 pt-1 text-center font-micro text-[8px] text-[#B81D24]">
                  ⚠ Esta factura hay que imprimirla sí o sí
                </div>
              </div>

              <p className="font-micro text-[9.5px] text-[#B81D24] flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3" />
                <span>Importante · Documento Obligatorio</span>
              </p>
              <h3 className="mt-0.5 font-serif-editorial text-2xl font-semibold text-[#681326]">
                Factura de Entrega
              </h3>
              <p className="mt-1 font-serif-editorial italic text-base text-[#5B4D47]">
                <strong className="not-italic text-[#B81D24]">¡Atención!</strong> Esta factura hay
                que imprimirla obligatoriamente en papel para completar la entrega de Navidad.
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={handlePrintInvoicePdf}
                className="ed-btn ed-btn-burgundy w-full py-3 inline-flex items-center justify-center gap-2"
              >
                <Printer className="w-3.5 h-3.5 text-[#E5C97B]" />
                <span>Imprimir factura</span>
              </motion.button>

              <button
                type="button"
                onClick={handlePreviewInvoice}
                className="ed-btn ed-btn-paper w-full py-2.5 inline-flex items-center justify-center gap-2"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>
                  {invoicePrinted
                    ? 'Ver lámina de nuevo (PDF A5)'
                    : 'Ver factura antes de imprimir'}
                </span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Second cheeky urgent footnote reminder! */}
        <div className="mt-6 px-4 py-3 bg-[#F1E8DC] border border-dashed border-[#B81D24]/60 rounded-[2px] flex flex-col sm:flex-row items-center justify-center gap-2 text-center">
          <span className="font-micro text-[9.5px] text-[#B81D24]">
            ⚠ Recordatorio importante:
          </span>
          <span className="font-serif-editorial italic text-base text-[#26201E]">
            No olvides pulsar en <strong>“Imprimir factura”</strong> — ¡en serio, tienes que
            imprimirla! (Consejo secreto: en cartulina marfil de 200 g queda de imprenta).
          </span>
        </div>

        {/* Replay button */}
        <div className="mt-6 pt-4 border-t border-[#C69F4E]/30 flex justify-center">
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onReplay();
            }}
            className="inline-flex items-center gap-1.5 font-micro text-[10px] text-[#7D6C62] hover:text-[#681326] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Repetir el juego desde el principio</span>
          </button>
        </div>
      </motion.div>

      {/* Modal 1: Map Preview + Print-Ready PDF Actions */}
      <AnimatePresence>
        {activeModal === 'map' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26201E]/55 backdrop-blur-[3px] overflow-y-auto"
            onClick={() => setActiveModal('none')}
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="stationery-double-border relative w-full max-w-2xl p-5 sm:p-7 my-auto"
            >
              <button
                type="button"
                aria-label="Cerrar mapa"
                onClick={() => {
                  soundEngine.playSoftPop(520);
                  setActiveModal('none');
                }}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F1E8DC] border border-[#C69F4E] text-[#681326] hover:bg-[#F0B7C5] flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center">
                <div className="flex justify-center mb-1.5">
                  <CoquetteBow width={58} variant="blush" />
                </div>
                <p className="font-micro text-[10px] text-[#2A5748]">
                  ✦ Plano Oficial Listo para Imprimir (A4) ✦
                </p>
                <h3 className="mt-1 font-serif-editorial text-3xl font-medium text-gold-foil">
                  {giftConfig.houseMap.title}
                </h3>
              </div>

              <div className="mt-4 kraft-panel p-3 sm:p-4">
                <div className="bg-[#FFFFFF] border border-[#C69F4E] p-3 sm:p-5 rounded-[2px]">
                  <img
                    src={giftConfig.houseMap.image}
                    alt={giftConfig.houseMap.title}
                    className="w-full max-h-[48vh] object-contain mx-auto"
                  />
                </div>
              </div>

              <p className="mt-3 text-center font-serif-editorial italic text-base text-[#5B4D47]">
                {giftConfig.houseMap.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleOpenMapPdf}
                  className="ed-btn ed-btn-burgundy px-6 py-3 inline-flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>Abrir PDF para imprimir</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDownloadMapPdf}
                  className="ed-btn ed-btn-paper px-6 py-3 inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar PDF (A4)</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal 2: SURPRISE! The "Factura" is the Ex-Libris Astronómico Solstice Letter! */}
      <AnimatePresence>
        {activeModal === 'invoice' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26201E]/60 backdrop-blur-[3px] overflow-y-auto"
            onClick={() => setActiveModal('none')}
          >
            <motion.div
              initial={{ scale: 0.92, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="stationery-card relative w-full max-w-lg p-4 sm:p-6 my-auto"
            >
              <button
                type="button"
                aria-label="Cerrar factura"
                onClick={() => {
                  soundEngine.playSoftPop(520);
                  setActiveModal('none');
                }}
                className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-[#F1E8DC] border border-[#C69F4E] text-[#681326] hover:bg-[#F0B7C5] flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>

              {/* On-screen preview of the Ex-Libris Astronómico Postal A5 */}
              <div className="relative bg-[#FFFFFF] border border-[#A67C2E] p-3 sm:p-4">
                {/* Inner arch SVG overlay */}
                <div className="relative border border-[#681326] rounded-t-[160px] px-6 sm:px-8 pt-10 pb-6 text-center">
                  {/* Winter Solstice Astronomical Diagram breaking the top arch */}
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-[#FFFFFF] px-3">
                    <svg width="124" height="36" viewBox="0 0 124 36" fill="none">
                      <line x1="16" y1="24" x2="108" y2="24" stroke="#681326" strokeWidth="1" strokeLinecap="round" />
                      <path d="M 46 24 A 16 16 0 0 1 78 24" stroke="#A67C2E" strokeWidth="1.2" fill="none" />
                      <circle cx="62" cy="19" r="4.5" stroke="#A67C2E" strokeWidth="0.9" fill="none" />
                      <line x1="62" y1="2" x2="62" y2="8" stroke="#A67C2E" strokeWidth="1" strokeLinecap="round" />
                      <line x1="48" y1="6" x2="52" y2="11" stroke="#A67C2E" strokeWidth="0.9" strokeLinecap="round" />
                      <line x1="76" y1="6" x2="72" y2="11" stroke="#A67C2E" strokeWidth="0.9" strokeLinecap="round" />
                      <line x1="39" y1="14" x2="44" y2="17" stroke="#A67C2E" strokeWidth="0.9" strokeLinecap="round" />
                      <line x1="85" y1="14" x2="80" y2="17" stroke="#A67C2E" strokeWidth="0.9" strokeLinecap="round" />
                      <path d="M 54 28 L 70 28 M 58 32 L 66 32" stroke="#A67C2E" strokeWidth="0.8" strokeLinecap="round" />
                      {/* Crescent moon */}
                      <path d="M 31 10 A 6.5 6.5 0 1 0 38 17.5 A 5 5 0 1 1 31 10 Z" stroke="#681326" strokeWidth="0.9" fill="none" />
                      {/* 4-point ceramic plate stars */}
                      <path d="M 19 20 L 20.4 23 L 23.4 24.2 L 20.4 25.4 L 19 28.4 L 17.6 25.4 L 14.6 24.2 L 17.6 23 Z" fill="#A67C2E" />
                      <path d="M 105 20 L 106.4 23 L 109.4 24.2 L 106.4 25.4 L 105 28.4 L 103.6 25.4 L 100.6 24.2 L 103.6 23 Z" fill="#A67C2E" />
                      <path d="M 91 9 L 92.2 12 L 95.2 13.2 L 92.2 14.4 L 91 17.4 L 89.8 14.4 L 86.8 13.2 L 89.8 12 Z" fill="#681326" />
                    </svg>
                  </div>

                  <p className="font-micro text-[9px] sm:text-[9.5px] tracking-[0.2em] text-[#A67C2E]">
                    {giftConfig.letter.solsticeKicker}
                  </p>
                  <p className="mt-1.5 font-serif-editorial italic text-2xl text-[#681326]">
                    {giftConfig.letter.forLine}
                  </p>

                  {/* Body with classic burgundy Drop-Cap H */}
                  <div className="mt-5 space-y-4 text-left font-serif-editorial text-[1.06rem] sm:text-[1.12rem] leading-relaxed text-[#26201E]">
                    <p>
                      <span className="float-left font-serif-editorial text-5xl leading-[0.8] font-semibold text-[#681326] pr-2.5 pt-1">
                        {giftConfig.letter.dropCapLetter}
                      </span>
                      {giftConfig.letter.firstParagraphRest}
                    </p>
                    <p>{giftConfig.letter.secondParagraph}</p>
                  </div>

                  {/* Contour-only minimalist bow divider */}
                  <div className="my-5 flex justify-center">
                    <svg width="210" height="22" viewBox="0 0 240 24" fill="none">
                      <line x1="4" y1="12" x2="96" y2="12" stroke="#A67C2E" strokeWidth="0.9" />
                      <line x1="144" y1="12" x2="236" y2="12" stroke="#A67C2E" strokeWidth="0.9" />
                      <g transform="translate(120, 11)">
                        <path d="M 0 -0.5 C -6 -7.5, -16 -6.5, -15 0.5 C -14 5.5, -5.5 4.8, 0 1 Z" stroke="#681326" strokeWidth="1" fill="none" />
                        <path d="M 0 -0.5 C 6 -7.5, 16 -6.5, 15 0.5 C 14 5.5, 5.5 4.8, 0 1 Z" stroke="#681326" strokeWidth="1" fill="none" />
                        <path d="M -1.5 2 L -7 10.5 M 1.5 2 L 7 10.5" stroke="#681326" strokeWidth="0.95" strokeLinecap="round" />
                        <circle cx="0" cy="0.5" r="2.2" stroke="#A67C2E" strokeWidth="0.9" fill="#FFFFFF" />
                      </g>
                    </svg>
                  </div>

                  <p className="font-serif-editorial italic text-[1.08rem] text-[#681326] px-2">
                    {giftConfig.letter.closingPhrase}
                  </p>

                  {/* Space for real ink signature */}
                  <div className="mt-7 mb-1.5 mx-auto w-44 border-b border-dotted border-[#A67C2E]/65" />
                  <p className="font-micro text-[8px] text-[#A67C2E]">
                    {giftConfig.letter.signatureHint}
                  </p>

                  <p className="mt-5 font-micro text-[8.5px] tracking-[0.22em] text-[#681326]">
                    {giftConfig.letter.colophon}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-center font-serif-editorial italic text-sm text-[#665852]">
                PDF listo en formato Postal A5 recortable dentro de A4 blanco (ideal en cartulina
                marfil de 200 g).
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePrintInvoicePdf}
                  className="ed-btn ed-btn-burgundy px-6 py-3 inline-flex items-center gap-2"
                >
                  <Printer className="w-4 h-4 text-[#E5C97B]" />
                  <span>Abrir PDF para imprimir</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDownloadInvoicePdf}
                  className="ed-btn ed-btn-paper px-5 py-3 inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar PDF A5</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
