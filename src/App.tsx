import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Music, RotateCcw, Home, Gift, Gamepad2 } from 'lucide-react';
import { giftConfig, type GiftItem, type DeliveryButtonOption } from './config/giftConfig';
import { soundEngine, type VoiceMood } from './audio/soundEngine';
import {
  EditorialBackdrop,
  CoquetteBow,
  OilPastelDivider,
  FourPointStar,
} from './components/EditorialBackdrop';
import { MonitoCharacter } from './components/MonitoCharacter';
import { DialogueBox, type DialogueAction } from './components/DialogueBox';
import { PrizeRoulette } from './components/PrizeRoulette';
import { PrizeRevealModal } from './components/PrizeRevealModal';
import { AllPrizesShowcase } from './components/AllPrizesShowcase';
import { AddressStepCard } from './components/AddressStepCard';
import { FinaleSection } from './components/FinaleSection';
import { GiftCrushGame } from './components/GiftCrushGame';

type AppMode = 'menu' | 'experience' | 'minigame';

type GameStage =
  | 'welcome_1'
  | 'welcome_2'
  | 'first_spin_ready'
  | 'first_spin_spinning'
  | 'first_prize_modal'
  | 'pesado_ask'
  | 'pesado_tease'
  | 'pesado_insist_1'
  | 'pesado_insist_2'
  | 'second_spin_ready'
  | 'second_spin_turbo'
  | 'second_spin_panic'
  | 'all_prizes_won'
  | 'address_form'
  | 'address_revealed'
  | 'finale';

export function App() {
  const [mode, setMode] = useState<AppMode>('menu');
  const [stage, setStage] = useState<GameStage>('welcome_1');
  const [wonFirstGift, setWonFirstGift] = useState<GiftItem | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [customDialogue, setCustomDialogue] = useState<string | null>(null);
  const [dialogueNonce, setDialogueNonce] = useState(0);
  const [bowUntied, setBowUntied] = useState(false);
  const [invoiceRevealed, setInvoiceRevealed] = useState(false);

  const [isMuted, setIsMuted] = useState(false);
  const [isMusicOn, setIsMusicOn] = useState(true);

  const bumpDialogue = (overrideText: string | null = null) => {
    setCustomDialogue(overrideText);
    setDialogueNonce((n) => n + 1);
  };

  const toggleMute = () => {
    soundEngine.unlock();
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
    if (!next) soundEngine.playSoftPop(640);
  };

  const toggleMusic = () => {
    soundEngine.unlock();
    const next = !isMusicOn;
    setIsMusicOn(next);
    soundEngine.setMusicEnabled(next);
    soundEngine.playSoftPop(next ? 740 : 480);
  };

  const startExperience = () => {
    soundEngine.unlock();
    soundEngine.playButtonClick();
    setWonFirstGift(null);
    setBowUntied(false);
    setInvoiceRevealed(false);
    setStage('welcome_1');
    setMode('experience');
    bumpDialogue(null);
  };

  const startMiniGame = () => {
    soundEngine.unlock();
    soundEngine.playButtonClick();
    setMode('minigame');
  };

  const goToMenu = () => {
    soundEngine.unlock();
    soundEngine.playSoftPop(600);
    setMode('menu');
  };

  const handleUntieAndStart = () => {
    soundEngine.unlock();
    soundEngine.playButtonClick();
    setBowUntied(true);
    window.setTimeout(() => {
      setStage('welcome_2');
      setBowUntied(false);
      bumpDialogue(null);
    }, 320);
  };

  const handleReplay = () => {
    soundEngine.playButtonClick();
    setWonFirstGift(null);
    setBowUntied(false);
    setInvoiceRevealed(false);
    setStage('welcome_1');
    bumpDialogue(null);
  };

  const characterMood: VoiceMood = (() => {
    switch (stage) {
      case 'welcome_1':
      case 'welcome_2':
      case 'first_spin_ready':
        return 'happy';
      case 'first_spin_spinning':
      case 'first_prize_modal':
      case 'second_spin_ready':
      case 'second_spin_turbo':
        return 'excited';
      case 'pesado_ask':
      case 'pesado_tease':
      case 'pesado_insist_1':
      case 'pesado_insist_2':
        return 'cheeky';
      case 'second_spin_panic':
        return 'panicked';
      case 'all_prizes_won':
        return 'celebrating';
      case 'address_form':
        return 'happy';
      case 'address_revealed':
        return 'smug';
      case 'finale':
        return invoiceRevealed ? 'loving' : 'cheeky';
    }
  })();

  const getDialogueProps = (): {
    text: string;
    onContinue?: () => void;
    continueLabel?: string;
    actions?: DialogueAction[];
  } => {
    const d = giftConfig.dialogues;

    switch (stage) {
      case 'welcome_1':
        return {
          text: d.welcome1,
          actions: [
            {
              label: 'Desatar el lazo y empezar',
              variant: 'burgundy',
              onClick: handleUntieAndStart,
            },
          ],
        };

      case 'welcome_2':
        return {
          text: d.welcome2,
          actions: [
            {
              label: 'Ver la ruleta de premios',
              variant: 'burgundy',
              onClick: () => {
                setStage('first_spin_ready');
                bumpDialogue(null);
              },
            },
          ],
        };

      case 'first_spin_ready':
        return {
          text: 'Aquí la tienes. Pulsa el botón o el centro de la ruleta para probar tu primer intento.',
        };

      case 'first_spin_spinning':
        return {
          text: 'Gira, gira, gira… ¿qué tesoro de la colección te tocará primero?',
        };

      case 'first_prize_modal':
        return {
          text: '¡Qué detalle tan bonito te acaba de tocar!',
        };

      case 'pesado_ask':
        return {
          text: d.afterFirstWin,
          actions: [
            {
              label: 'Sí, quiero otro intento',
              variant: 'burgundy',
              onClick: () => {
                soundEngine.playCheekyBoing(1);
                setStage('pesado_insist_1');
                bumpDialogue(null);
              },
            },
            {
              label: 'No hace falta…',
              variant: 'paper',
              onClick: () => {
                soundEngine.playCheekyBoing(1);
                setStage('pesado_tease');
                bumpDialogue(null);
              },
            },
          ],
        };

      case 'pesado_tease':
        return {
          text: d.insistDeclineTease,
          actions: [
            {
              label: 'Vale, sí quiero otro intento',
              variant: 'burgundy',
              onClick: () => {
                soundEngine.playCheekyBoing(1);
                setStage('pesado_insist_1');
                bumpDialogue(null);
              },
            },
          ],
        };

      case 'pesado_insist_1':
        return {
          text: d.insist1,
          actions: [
            {
              label: 'Sí, estoy segurísima',
              variant: 'pine',
              onClick: () => {
                soundEngine.playCheekyBoing(2);
                setStage('pesado_insist_2');
                bumpDialogue(null);
              },
            },
          ],
        };

      case 'pesado_insist_2':
        return {
          text: d.insist2,
          actions: [
            {
              label: '¡Que sí! Dame otro intento',
              variant: 'burgundy',
              onClick: () => {
                soundEngine.playDialogueAdvance();
                setStage('second_spin_ready');
                bumpDialogue(null);
              },
            },
          ],
        };

      case 'second_spin_ready':
        return {
          text: d.grantSecondAttempt,
        };

      case 'second_spin_turbo':
        return {
          text: '¡Allá va! Espera… ¿por qué está cogiendo tanta velocidad?!',
        };

      case 'second_spin_panic':
        return {
          text: d.turboPanic,
        };

      case 'all_prizes_won':
        return {
          text: d.allPrizesWon,
        };

      case 'address_form':
        return {
          text: customDialogue ?? d.askAddress,
        };

      case 'address_revealed':
        return {
          text: d.addressPlotTwist,
        };

      case 'finale':
        return {
          text: invoiceRevealed ? d.finaleAfterInvoice : d.finaleBanner,
        };
    }
  };

  const dialogueProps = getDialogueProps();

  const showRoulette =
    stage === 'first_spin_ready' ||
    stage === 'first_spin_spinning' ||
    stage === 'first_prize_modal' ||
    stage === 'pesado_ask' ||
    stage === 'pesado_tease' ||
    stage === 'pesado_insist_1' ||
    stage === 'pesado_insist_2' ||
    stage === 'second_spin_ready' ||
    stage === 'second_spin_turbo' ||
    stage === 'second_spin_panic';

  const rouletteMode: 'normal' | 'turbo' =
    stage === 'second_spin_ready' ||
    stage === 'second_spin_turbo' ||
    stage === 'second_spin_panic'
      ? 'turbo'
      : 'normal';

  const canSpinWheel =
    stage === 'first_spin_ready' || stage === 'second_spin_ready';

  const stepNumber = (() => {
    if (stage === 'welcome_1' || stage === 'welcome_2') return 1;
    if (
      stage === 'first_spin_ready' ||
      stage === 'first_spin_spinning' ||
      stage === 'first_prize_modal'
    )
      return 2;
    if (
      stage === 'pesado_ask' ||
      stage === 'pesado_tease' ||
      stage === 'pesado_insist_1' ||
      stage === 'pesado_insist_2'
    )
      return 3;
    if (
      stage === 'second_spin_ready' ||
      stage === 'second_spin_turbo' ||
      stage === 'second_spin_panic' ||
      stage === 'all_prizes_won'
    )
      return 4;
    if (stage === 'address_form' || stage === 'address_revealed') return 5;
    return 6;
  })();

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-x-hidden">
      <EditorialBackdrop />

      {/* Minimal Editorial Stationery Header */}
      <header className="no-print relative z-20 w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goToMenu}
          className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-[#FAF7F2]/95 border border-[#C69F4E] hover:border-[#681326] rounded-[2px] cursor-pointer transition"
        >
          <FourPointStar size={11} color="#C69F4E" />
          <span className="font-micro text-[10px] sm:text-[11px] text-[#681326]">
            Colección de Navidad
          </span>
          {mode === 'experience' && (
            <>
              <span className="hidden sm:inline text-[#C69F4E]">·</span>
              <span className="hidden sm:inline font-micro text-[10px] text-[#2A5748]">
                Capítulo 0{stepNumber} / 06
              </span>
            </>
          )}
          {mode === 'minigame' && (
            <>
              <span className="hidden sm:inline text-[#C69F4E]">·</span>
              <span className="hidden sm:inline font-micro text-[10px] text-[#2A5748]">
                Regalo Crush
              </span>
            </>
          )}
        </button>

        {/* Navigation + Replay + Audio Controls */}
        <div className="flex items-center gap-2">
          {mode !== 'menu' && (
            <button
              type="button"
              onClick={goToMenu}
              title="Volver al menú principal"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C69F4E] bg-[#FAF7F2] hover:bg-[#F1E8DC] text-[#681326] transition cursor-pointer font-micro text-[9.5px]"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Menú</span>
            </button>
          )}

          {mode === 'experience' && stage !== 'welcome_1' && (
            <button
              type="button"
              onClick={handleReplay}
              title="Reiniciar desde el principio"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C69F4E] bg-[#FAF7F2] hover:bg-[#F1E8DC] text-[#681326] transition cursor-pointer font-micro text-[9.5px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Repetir</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleMusic}
            title={isMusicOn ? 'Pausar música navideña' : 'Activar música navideña'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition cursor-pointer font-micro text-[9.5px] ${
              isMusicOn && !isMuted
                ? 'bg-[#F1E8DC] border-[#C69F4E] text-[#681326]'
                : 'bg-[#FAF7F2] border-[#DFC7AD] text-[#9A8A80]'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isMusicOn && !isMuted ? 'Música' : 'Silencio'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Activar sonido' : 'Silenciar sonido'}
            className="w-9 h-9 rounded-full bg-[#FAF7F2] border border-[#C69F4E] text-[#681326] flex items-center justify-center hover:bg-[#F1E8DC] transition cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-[#B81D24]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#2A5748]" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-4 sm:py-6 flex flex-col items-center justify-center gap-5 sm:gap-6">
        <AnimatePresence mode="wait">
          {/* ===================== MAIN MENU ===================== */}
          {mode === 'menu' && (
            <motion.div
              key="main-menu"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="stationery-double-border relative w-full max-w-2xl px-6 sm:px-10 pt-9 pb-8 flex flex-col items-center text-center"
            >
              <div className="absolute -top-5 left-1/2 -translate-x-1/2">
                <CoquetteBow width={88} variant="blush" />
              </div>

              <p className="font-micro text-[10.5px] text-[#681326] mt-1">
                ✦ Solsticio de Invierno · Edición Especial para {giftConfig.recipientName} ✦
              </p>

              <h1 className="mt-2 font-serif-editorial text-4xl sm:text-5xl font-medium text-gold-foil leading-tight">
                El Juego de Navidad
              </h1>
              <p className="mt-1 font-serif-editorial italic text-lg sm:text-xl text-[#5D4F49] max-w-md">
                Elige si quieres empezar la sorpresa para ganar tus regalos o echar una partida al
                jueguito navideño
              </p>

              <OilPastelDivider className="my-3.5" />

              <MonitoCharacter mood="happy" size="md" />

              {/* Decorative Preview Row of the 6 Real Gift Sprites */}
              <div className="mt-3 mb-6 flex items-center justify-center gap-2 sm:gap-3">
                {giftConfig.gifts.map((g, idx) => (
                  <motion.div
                    key={g.id}
                    whileHover={{ y: -3, scale: 1.08 }}
                    title={g.title}
                    className="w-10 h-10 sm:w-11 sm:h-11"
                    style={{
                      backgroundImage: "url('./assets/sprites/regalos-spritesheet.png')",
                      backgroundSize: '600% 100%',
                      backgroundPosition: `${(idx / 5) * 100}% 0%`,
                      backgroundRepeat: 'no-repeat',
                    }}
                  />
                ))}
              </div>

              {/* Two Main Editorial Menu Cards / Buttons */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                {/* Option 1: Empezar experiencia para ganar regalos */}
                <motion.div
                  whileHover={{ y: -2 }}
                  className="kraft-panel p-5 flex flex-col justify-between border border-[#C69F4E]"
                >
                  <div>
                    <p className="font-micro text-[9.5px] text-[#681326]">
                      ✦ Aventura Principal
                    </p>
                    <h2 className="mt-1 font-serif-editorial text-2xl font-semibold text-[#26201E] leading-snug">
                      Experiencia de Regalos
                    </h2>
                    <p className="mt-1 font-serif-editorial italic text-base text-[#5D4F49]">
                      Gira la ruleta con Noelito, descubre tus regalos, el mapa del tesoro y tu
                      factura obligatoria.
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={startExperience}
                    className="ed-btn ed-btn-burgundy mt-4 w-full py-3 px-4 inline-flex items-center justify-center gap-2 text-center leading-tight"
                  >
                    <Gift className="w-4 h-4 text-[#E5C97B] shrink-0" />
                    <span>Empezar experiencia para ganar regalos</span>
                  </motion.button>
                </motion.div>

                {/* Option 2: Jugar jueguito (Candy Crush con sprites de los regalos) */}
                <motion.div
                  whileHover={{ y: -2 }}
                  className="kraft-panel p-5 flex flex-col justify-between border border-[#C69F4E]"
                >
                  <div>
                    <p className="font-micro text-[9.5px] text-[#2A5748]">
                      ✦ Mini-Juego · Match-3
                    </p>
                    <h2 className="mt-1 font-serif-editorial text-2xl font-semibold text-[#26201E] leading-snug">
                      Regalo Crush
                    </h2>
                    <p className="mt-1 font-serif-editorial italic text-base text-[#5D4F49]">
                      Combina los sprites de todos tus regalos al estilo Candy Crush, haz combos y
                      bate tu récord.
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={startMiniGame}
                    className="ed-btn ed-btn-pine mt-4 w-full py-3 px-4 inline-flex items-center justify-center gap-2"
                  >
                    <Gamepad2 className="w-4 h-4 text-[#E5C97B] shrink-0" />
                    <span>Jugar jueguito</span>
                  </motion.button>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ===================== CANDY CRUSH MINI-GAME ===================== */}
          {mode === 'minigame' && (
            <motion.div
              key="minigame-mode"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <GiftCrushGame
                onBackToMenu={goToMenu}
                onStartExperience={startExperience}
              />
            </motion.div>
          )}

          {/* ===================== MAIN GIFT EXPERIENCE ===================== */}
          {mode === 'experience' && (
            <motion.div
              key="experience-mode"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center gap-5 sm:gap-6"
            >
              <AnimatePresence mode="wait">
                {/* Step 1: Welcome Cover */}
                {(stage === 'welcome_1' || stage === 'welcome_2') && (
                  <motion.div
                    key="welcome-hero"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35 }}
                    className="stationery-double-border relative w-full max-w-xl px-6 sm:px-10 pt-8 pb-6 flex flex-col items-center text-center"
                  >
                    <motion.button
                      type="button"
                      aria-label="Desatar lazo navideño"
                      onClick={stage === 'welcome_1' ? handleUntieAndStart : undefined}
                      animate={
                        bowUntied
                          ? { scale: 1.35, opacity: 0, y: -12 }
                          : { scale: 1, opacity: 1, y: 0 }
                      }
                      whileHover={stage === 'welcome_1' ? { scale: 1.08 } : undefined}
                      transition={{ duration: 0.3 }}
                      className={`absolute -top-5 left-1/2 -translate-x-1/2 ${
                        stage === 'welcome_1' ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <CoquetteBow width={88} variant="blush" />
                    </motion.button>

                    <p className="font-micro text-[10.5px] text-[#681326] mt-1">
                      ✦ Edición Especial para {giftConfig.recipientName} ✦
                    </p>

                    <h1 className="mt-1.5 font-serif-editorial text-4xl sm:text-5xl font-medium text-gold-foil leading-tight">
                      El Juego de Navidad
                    </h1>
                    <p className="font-serif-editorial italic text-base sm:text-lg text-[#665852]">
                      Una pequeña ruleta artesanal llena de sorpresas
                    </p>

                    <OilPastelDivider className="my-3" />

                    <MonitoCharacter mood={characterMood} isSpeaking={isSpeaking} size="lg" />
                  </motion.div>
                )}

                {/* Steps 2, 3 & 4: Roulette Wheel */}
                {showRoulette && (
                  <motion.div
                    key="roulette-arena"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.35 }}
                    className="w-full flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12"
                  >
                    <PrizeRoulette
                      gifts={giftConfig.gifts}
                      targetGiftIndex={giftConfig.firstSpinGiftIndex}
                      mode={rouletteMode}
                      canSpin={canSpinWheel}
                      onSpinStart={() => {
                        if (rouletteMode === 'normal') {
                          setStage('first_spin_spinning');
                        } else {
                          setStage('second_spin_turbo');
                        }
                        bumpDialogue(null);
                      }}
                      onNormalSpinComplete={(gift) => {
                        setWonFirstGift(gift);
                        setStage('first_prize_modal');
                        bumpDialogue(null);
                      }}
                      onTurboPanic={() => {
                        setStage('second_spin_panic');
                        bumpDialogue(null);
                      }}
                      onTurboComplete={() => {
                        setStage('all_prizes_won');
                        bumpDialogue(null);
                      }}
                    />

                    <div className="flex flex-col items-center">
                      <MonitoCharacter mood={characterMood} isSpeaking={isSpeaking} size="md" />
                    </div>
                  </motion.div>
                )}

                {/* Step 4 Finale: All Prizes Framed Gallery */}
                {stage === 'all_prizes_won' && (
                  <motion.div
                    key="all-prizes"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full flex flex-col items-center gap-4"
                  >
                    <MonitoCharacter mood={characterMood} isSpeaking={isSpeaking} size="sm" />
                    <AllPrizesShowcase
                      gifts={giftConfig.gifts}
                      onClaimAll={() => {
                        setStage('address_form');
                        bumpDialogue(null);
                      }}
                    />
                  </motion.div>
                )}

                {/* Step 5: Address Form & Plot Twist */}
                {(stage === 'address_form' || stage === 'address_revealed') && (
                  <motion.div
                    key="address-stage"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full flex flex-col items-center gap-4"
                  >
                    <MonitoCharacter mood={characterMood} isSpeaking={isSpeaking} size="sm" />
                    <AddressStepCard
                      deliveryButtons={giftConfig.deliveryButtons}
                      savedAddress={giftConfig.savedAddress}
                      onSelectDeliveryOption={(opt: DeliveryButtonOption) => {
                        bumpDialogue(opt.monitoQuip);
                      }}
                      onPlotTwistRevealed={() => {
                        setStage('address_revealed');
                        bumpDialogue(null);
                      }}
                      onProceedToFinale={() => {
                        setStage('finale');
                        bumpDialogue(null);
                      }}
                    />
                  </motion.div>
                )}

                {/* Step 6: Finale — Print Map PDF & Urgent "Imprimir Factura" */}
                {stage === 'finale' && (
                  <motion.div
                    key="finale-stage"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full flex flex-col items-center gap-4"
                  >
                    <MonitoCharacter mood={characterMood} isSpeaking={isSpeaking} size="sm" />
                    <FinaleSection
                      onReplay={handleReplay}
                      onInvoiceOpened={() => {
                        if (!invoiceRevealed) {
                          setInvoiceRevealed(true);
                          bumpDialogue(null);
                        }
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Tactile Stationery Dialogue Box */}
              <div className="no-print w-full mt-2">
                <DialogueBox
                  speakerName={giftConfig.characterName}
                  text={dialogueProps.text}
                  mood={characterMood}
                  onSpeakingChange={setIsSpeaking}
                  onContinue={dialogueProps.onContinue}
                  continueLabel={dialogueProps.continueLabel}
                  actions={dialogueProps.actions}
                  dialogueKey={`${stage}-${dialogueNonce}`}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Prize #1 Framed Modal */}
      <AnimatePresence>
        {mode === 'experience' && stage === 'first_prize_modal' && wonFirstGift && (
          <PrizeRevealModal
            gift={wonFirstGift}
            onContinue={() => {
              setStage('pesado_ask');
              bumpDialogue(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Subtle Editorial Colophon Footer */}
      <footer className="no-print relative z-10 pb-5 pt-2 text-center font-micro text-[9.5px] text-[#8E7B6A]">
        ✦ Colección de Navidad · Hecho con cariño para {giftConfig.recipientName} ✦
      </footer>
    </div>
  );
}

export default App;
