import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { VoiceMood } from '../audio/soundEngine';

interface MonitoCharacterProps {
  mood: VoiceMood;
  isSpeaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const MonitoCharacter: React.FC<MonitoCharacterProps> = ({
  mood,
  isSpeaking = false,
  size = 'md',
  className = '',
}) => {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 140);
    }, 3400);
    return () => window.clearInterval(interval);
  }, []);

  const sizeClass =
    size === 'sm'
      ? 'w-24 h-24 sm:w-28 sm:h-28'
      : size === 'lg'
        ? 'w-36 h-36 sm:w-44 sm:h-44'
        : 'w-32 h-32 sm:w-38 sm:h-38';

  const bodyAnimation = (() => {
    switch (mood) {
      case 'panicked':
        return {
          x: [-3.5, 3.5, -2.5, 2.5, 0],
          y: [0, -5, 0, -3.5, 0],
          rotate: [-3.5, 3.5, -2.5, 2.5, 0],
          transition: { duration: 0.34, repeat: Infinity },
        };
      case 'celebrating':
      case 'excited':
        return {
          y: [0, -10, 0],
          scaleX: [1, 0.97, 1.03, 1],
          scaleY: [1, 1.04, 0.97, 1],
          transition: { duration: 0.72, repeat: Infinity, ease: 'easeInOut' as const },
        };
      case 'cheeky':
        return {
          rotate: [-2.2, 2.5, -2.2],
          y: [0, -2.5, 0],
          transition: { duration: 1.9, repeat: Infinity, ease: 'easeInOut' as const },
        };
      case 'smug':
        return {
          rotate: [0, 2.5, -1, 0],
          y: [0, -3, 0],
          transition: { duration: 2.3, repeat: Infinity, ease: 'easeInOut' as const },
        };
      default:
        return {
          y: [0, -4, 0],
          transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const },
        };
    }
  })();

  const renderEyes = () => {
    if (mood === 'celebrating') {
      return (
        <g stroke="#26201E" strokeWidth="3.8" strokeLinecap="round" fill="none">
          <path d="M 74 104 Q 82 95 90 104" />
          <path d="M 110 104 Q 118 95 126 104" />
        </g>
      );
    }

    if (mood === 'panicked') {
      return (
        <g>
          <circle cx="82" cy="103" r="10" fill="#FAF7F2" stroke="#26201E" strokeWidth="2.6" />
          <circle cx="118" cy="103" r="10" fill="#FAF7F2" stroke="#26201E" strokeWidth="2.6" />
          <circle cx="83" cy="103" r="3.8" fill="#26201E" />
          <circle cx="117" cy="103" r="3.8" fill="#26201E" />
          <path d="M 71 88 Q 81 82 90 88" stroke="#4D3324" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M 110 88 Q 119 82 129 88" stroke="#4D3324" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
      );
    }

    if (mood === 'cheeky') {
      return (
        <g>
          <ellipse cx="82" cy="104" rx="7.2" ry="6.8" fill="#26201E" />
          <ellipse cx="118" cy="104" rx="7.2" ry="6.8" fill="#26201E" />
          <circle cx="84.5" cy="102" r="2.4" fill="#FAF7F2" />
          <circle cx="120.5" cy="102" r="2.4" fill="#FAF7F2" />
          <path d="M 72 99 L 92 101" stroke="#F6E5CF" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M 108 101 L 128 99" stroke="#F6E5CF" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M 72 92 Q 82 85 92 92" stroke="#4D3324" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <path d="M 109 94 L 127 92" stroke="#4D3324" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        </g>
      );
    }

    if (mood === 'smug') {
      return (
        <g>
          <ellipse cx="82" cy="103" rx="7.2" ry="8.2" fill="#26201E" />
          <circle cx="84.5" cy="99.5" r="2.8" fill="#FAF7F2" />
          <path
            d="M 110 104 Q 118 96 126 104"
            stroke="#26201E"
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M 73 90 Q 82 86 90 90" stroke="#4D3324" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </g>
      );
    }

    if (isBlinking) {
      return (
        <g stroke="#26201E" strokeWidth="3.6" strokeLinecap="round" fill="none">
          <path d="M 75 104 Q 82 108 89 104" />
          <path d="M 111 104 Q 118 108 125 104" />
        </g>
      );
    }

    return (
      <g>
        <ellipse cx="82" cy="103" rx="7.4" ry="8.5" fill="#26201E" />
        <ellipse cx="118" cy="103" rx="7.4" ry="8.5" fill="#26201E" />
        <circle cx="84.5" cy="99.5" r="2.8" fill="#FAF7F2" />
        <circle cx="120.5" cy="99.5" r="2.8" fill="#FAF7F2" />
        <circle cx="79.5" cy="106.5" r="1.4" fill="#FAF7F2" opacity="0.85" />
        <circle cx="115.5" cy="106.5" r="1.4" fill="#FAF7F2" opacity="0.85" />
        {mood === 'excited' && (
          <>
            <path d="M 82 95.5 L 83.2 99 L 86.5 100 L 83.2 101 L 82 104.5 L 80.8 101 L 77.5 100 L 80.8 99 Z" fill="#E5C97B" />
            <path d="M 118 95.5 L 119.2 99 L 122.5 100 L 119.2 101 L 118 104.5 L 116.8 101 L 113.5 100 L 116.8 99 Z" fill="#E5C97B" />
          </>
        )}
      </g>
    );
  };

  const renderMouth = () => {
    if (mood === 'panicked') {
      return <ellipse cx="100" cy="126" rx="7" ry="9" fill="#B81D24" stroke="#26201E" strokeWidth="2.4" />;
    }

    if (isSpeaking) {
      return (
        <motion.ellipse
          cx="100"
          cy="125"
          rx="7.5"
          fill="#B81D24"
          stroke="#26201E"
          strokeWidth="2.4"
          animate={{ ry: [3, 7, 3.6, 6.4, 3] }}
          transition={{ duration: 0.36, repeat: Infinity }}
        />
      );
    }

    if (mood === 'cheeky') {
      return (
        <path
          d="M 92 125 Q 102 127 110 121"
          stroke="#26201E"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
      );
    }

    if (mood === 'celebrating' || mood === 'excited') {
      return (
        <path
          d="M 89 121 Q 100 135 111 121 Z"
          fill="#B81D24"
          stroke="#26201E"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      );
    }

    return (
      <path
        d="M 91 122 Q 100 131 109 122"
        stroke="#26201E"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
    );
  };

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${sizeClass} ${className}`}>
      {/* Refined stationery reaction micro-tags */}
      {mood === 'cheeky' && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, y: [0, -3, 0] }}
          transition={{ y: { duration: 1.6, repeat: Infinity } }}
          className="absolute -top-2 -right-3 z-20 bg-[#FAF7F2] border border-[#C69F4E] text-[#681326] font-micro text-[9.5px] px-2.5 py-0.5 rounded-[2px]"
        >
          ¿Segura?
        </motion.div>
      )}

      {mood === 'panicked' && (
        <motion.div
          animate={{ rotate: [-8, 8, -8], scale: [1, 1.1, 1] }}
          transition={{ duration: 0.32, repeat: Infinity }}
          className="absolute -top-2 -right-2 z-20 bg-[#B81D24] border border-[#C69F4E] text-[#FAF7F2] font-micro text-[9px] px-2 py-0.5 rounded-[2px]"
        >
          ¡Socorro!
        </motion.div>
      )}

      {mood === 'celebrating' && (
        <motion.svg
          animate={{ rotate: [0, 15, 0], scale: [0.95, 1.15, 0.95] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="absolute -top-1 -right-1 z-20 w-5 h-5"
          viewBox="0 0 24 24"
        >
          <path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#C69F4E" />
        </motion.svg>
      )}

      {mood === 'loving' && (
        <motion.span
          animate={{ y: [0, -7, 0], opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute -top-1 -right-1 z-20 text-[#681326] font-serif-editorial text-xl"
        >
          ♥
        </motion.span>
      )}

      <motion.svg
        viewBox="0 0 200 215"
        className="w-full h-full overflow-visible"
        animate={bodyAnimation}
      >
        {/* Subtle warm kraft paper ground shadow */}
        <ellipse cx="100" cy="202" rx="44" ry="7.5" fill="#DFC7AD" opacity="0.6" />

        {/* Wagging curly monkey tail */}
        <motion.path
          d="M 134 176 C 166 176, 179 152, 167 135 C 160 124, 148 133, 154 142"
          fill="none"
          stroke="#7E5238"
          strokeWidth="10"
          strokeLinecap="round"
          style={{ transformOrigin: '134px 176px' }}
          animate={{ rotate: [-5, 8, -5] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Villager body */}
        <ellipse cx="100" cy="167" rx="36" ry="32" fill="#8C5D40" />

        {/* Velvet Burgundy Christmas Sweater with Gold Foil Stars */}
        <path
          d="M 66 156 Q 100 144 134 156 L 136 184 Q 100 198 64 184 Z"
          fill="#681326"
        />
        <path
          d="M 65 171 Q 100 180 135 171"
          stroke="#FAF7F2"
          strokeWidth="5"
          fill="none"
        />
        {/* Tiny ceramic-plate gold dots on sweater */}
        <circle cx="82" cy="175" r="2.2" fill="#C69F4E" />
        <circle cx="100" cy="177" r="2.5" fill="#C69F4E" />
        <circle cx="118" cy="175" r="2.2" fill="#C69F4E" />

        {/* Little feet */}
        <ellipse cx="83" cy="195" rx="12.5" ry="7.5" fill="#774D33" />
        <ellipse cx="117" cy="195" rx="12.5" ry="7.5" fill="#774D33" />

        {/* Left & Right Arms snugly attached to shoulders */}
        <motion.g
          style={{ transformOrigin: '67px 162px' }}
          animate={
            mood === 'panicked'
              ? { rotate: [-38, 20, -38] }
              : mood === 'celebrating' || mood === 'excited'
                ? { rotate: [-42, -18, -42] }
                : { rotate: [-6, 8, -6] }
          }
          transition={{
            duration: mood === 'panicked' ? 0.25 : 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <ellipse cx="60" cy="166" rx="13" ry="8.5" transform="rotate(-20 60 166)" fill="#8B5C3F" />
          <circle cx="51" cy="164" r="6.5" fill="#F6E5CF" />
        </motion.g>

        <motion.g
          style={{ transformOrigin: '133px 162px' }}
          animate={
            mood === 'panicked'
              ? { rotate: [38, -20, 38] }
              : mood === 'celebrating' || mood === 'excited'
                ? { rotate: [42, 18, 42] }
                : mood === 'happy'
                  ? { rotate: [20, -14, 20] }
                  : { rotate: [6, -6, 6] }
          }
          transition={{
            duration: mood === 'panicked' ? 0.25 : 1.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <ellipse cx="140" cy="166" rx="13" ry="8.5" transform="rotate(20 140 166)" fill="#8B5C3F" />
          <circle cx="149" cy="164" r="6.5" fill="#F6E5CF" />
        </motion.g>

        {/* Knitted Pine-Green Scarf (#2A5748 from the ceramic DIY mug box!) */}
        <path
          d="M 69 144 Q 100 158 131 144 Q 134 156 126 161 Q 100 172 74 161 Q 66 156 69 144 Z"
          fill="#2A5748"
          stroke="#1C3C31"
          strokeWidth="2"
        />
        <path
          d="M 111 157 L 122 183 L 107 185 L 100 159 Z"
          fill="#234A3D"
          stroke="#1C3C31"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1="108" y1="176" x2="119" y2="174" stroke="#C69F4E" strokeWidth="2.4" />

        {/* Monkey Ears */}
        <circle cx="49" cy="100" r="18.5" fill="#8B5C3F" />
        <circle cx="49" cy="100" r="11" fill="#F0B7C5" opacity="0.85" />
        <circle cx="151" cy="100" r="18.5" fill="#8B5C3F" />
        <circle cx="151" cy="100" r="11" fill="#F0B7C5" opacity="0.85" />

        {/* Head */}
        <circle cx="100" cy="101" r="50" fill="#8C5D40" />

        {/* Warm cotton-cream monkey face */}
        <path
          d="M 100 73 C 83 66, 61 78, 63 102 C 64 114, 59 124, 67 134 C 76 144, 124 144, 133 134 C 141 124, 136 114, 137 102 C 139 78, 117 66, 100 73 Z"
          fill="#F6E5CF"
        />

        {/* Dusty-rose cheeks (#F0B7C5) */}
        <ellipse
          cx="69"
          cy="117"
          rx="10"
          ry="5.8"
          fill="#F0B7C5"
          opacity={mood === 'loving' ? 0.95 : 0.7}
        />
        <ellipse
          cx="131"
          cy="117"
          rx="10"
          ry="5.8"
          fill="#F0B7C5"
          opacity={mood === 'loving' ? 0.95 : 0.7}
        />

        {/* Little nose */}
        <ellipse cx="100" cy="113" rx="4.2" ry="2.8" fill="#5D3B26" />

        {renderEyes()}
        {renderMouth()}

        {/* Velvet Burgundy & KIKO Crimson Santa Cap with Coquette Blush Bow! */}
        <g>
          <path
            d="M 57 68 C 66 28, 112 16, 148 34 C 156 38, 160 47, 152 54 C 140 50, 128 52, 138 66 Z"
            fill="#681326"
            stroke="#4D0D1B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Subtle velvet sheen highlight */}
          <path
            d="M 74 52 C 84 32, 112 26, 134 34"
            stroke="#9C233D"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.55"
          />
          {/* Cream wool pom-pom */}
          <motion.circle
            cx="157"
            cy="53"
            r="11.5"
            fill="#FAF7F2"
            stroke="#DFC7AD"
            strokeWidth="2"
            animate={{ y: [0, 2.5, 0], x: [0, 1.5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Linen cream hat trim */}
          <rect
            x="51"
            y="59"
            width="98"
            height="18"
            rx="9"
            fill="#FAF7F2"
            stroke="#DFC7AD"
            strokeWidth="2"
          />
          {/* Coquette Dusty-Pink Ribbon Bow on hat trim */}
          <g transform="translate(72, 67)">
            <path d="M0 0 C-7 -7, -16 -5, -14 1 C-12 6, -5 5, 0 1 Z" fill="#F0B7C5" stroke="#681326" strokeWidth="1.2" />
            <path d="M0 0 C7 -7, 16 -5, 14 1 C12 6, 5 5, 0 1 Z" fill="#F0B7C5" stroke="#681326" strokeWidth="1.2" />
            <circle cx="0" cy="0.5" r="2.8" fill="#C69F4E" />
          </g>
        </g>
      </motion.svg>
    </div>
  );
};
