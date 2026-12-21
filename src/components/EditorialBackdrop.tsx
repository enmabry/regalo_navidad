import React from 'react';

export const FourPointStar: React.FC<{
  size?: number;
  className?: string;
  color?: string;
}> = ({ size = 14, className = '', color = '#C69F4E' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z"
      fill={color}
    />
  </svg>
);

export const SixPointStar: React.FC<{
  size?: number;
  className?: string;
  color?: string;
}> = ({ size = 14, className = '', color = '#C69F4E' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="12" cy="12" r="2" fill={color} />
  </svg>
);

export const CoquetteBow: React.FC<{
  className?: string;
  width?: number;
  variant?: 'blush' | 'burgundy' | 'gold';
}> = ({ className = '', width = 76, variant = 'blush' }) => {
  const palette =
    variant === 'burgundy'
      ? { fill: '#681326', stroke: '#C69F4E', knot: '#B81D24', inner: '#8C1D35' }
      : variant === 'gold'
        ? { fill: '#DFC06E', stroke: '#9B7325', knot: '#C69F4E', inner: '#F2DD9E' }
        : { fill: '#F0B7C5', stroke: '#681326', knot: '#681326', inner: '#F8D4DD' };

  const height = Math.round((width * 42) / 96);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 96 42"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Left & right satin loops */}
      <path
        d="M48 18 C35 3, 13 5, 15 19 C17 29, 35 27, 48 21 Z"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M48 18 C61 3, 83 5, 81 19 C79 29, 61 27, 48 21 Z"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Soft inner silk folds */}
      <path
        d="M42 19 C34 13, 24 14, 24 19"
        stroke={palette.inner}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M54 19 C62 13, 72 14, 72 19"
        stroke={palette.inner}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Hanging ribbon tails */}
      <path
        d="M45 22 L32 39 L39 36.5 L47 23 Z"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M51 22 L64 39 L57 36.5 L49 23 Z"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Velvet center knot */}
      <ellipse
        cx="48"
        cy="19.5"
        rx="6"
        ry="4.8"
        fill={palette.knot}
        stroke="#C69F4E"
        strokeWidth="1"
      />
    </svg>
  );
};

/** Subtle organic oil-pastel horizontal rule using SVG feDisplacementMap */
export const OilPastelDivider: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 360 16"
    fill="none"
    className={`w-full max-w-[260px] h-4 mx-auto ${className}`}
    aria-hidden="true"
  >
    <defs>
      <filter id="oil-pastel-edge" x="-5%" y="-20%" width="110%" height="140%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.06"
          numOctaves="2"
          result="noise"
        />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" />
      </filter>
    </defs>
    <path
      d="M 8 8 Q 75 6.5 154 8.2"
      stroke="#C69F4E"
      strokeWidth="1.2"
      strokeLinecap="round"
      filter="url(#oil-pastel-edge)"
    />
    <path
      d="M180 2 L182 6.2 L186 8 L182 9.8 L180 14 L178 9.8 L174 8 L178 6.2 Z"
      fill="#C69F4E"
    />
    <path
      d="M 206 7.8 Q 285 9.2 352 7.8"
      stroke="#C69F4E"
      strokeWidth="1.2"
      strokeLinecap="round"
      filter="url(#oil-pastel-edge)"
    />
  </svg>
);

export const EditorialBackdrop: React.FC = () => {
  const marginDots = [12, 24, 36, 48, 60, 72, 84];

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 no-print"
      aria-hidden="true"
    >
      {/* Cotton-paper linen base with warm soft kraft radial glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(241, 232, 220, 0.55) 0%, rgba(250, 247, 242, 0) 58%), radial-gradient(circle at 12% 88%, rgba(240, 183, 197, 0.14) 0%, transparent 40%), radial-gradient(circle at 88% 85%, rgba(42, 87, 72, 0.08) 0%, transparent 42%), #FAF7F2',
        }}
      />

      {/* Tactile fixed cotton-linen paper noise overlay (feTurbulence opacity: 0.04) */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.045]">
        <filter id="editorial-linen-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#editorial-linen-grain)" />
      </svg>

      {/* Delicate fine editorial page margin frame on larger screens */}
      <div className="hidden sm:block absolute inset-4 border border-[#C69F4E]/35 rounded-[2px]" />

      {/* Diminutive gold polka dots along left & right margins (echoing the gift box) */}
      <div className="hidden md:flex flex-col justify-between items-center fixed left-7 top-16 bottom-16 opacity-45">
        {marginDots.map((d) => (
          <span
            key={`l-${d}`}
            className="w-1 h-1 rounded-full bg-[#C69F4E]"
          />
        ))}
      </div>
      <div className="hidden md:flex flex-col justify-between items-center fixed right-7 top-16 bottom-16 opacity-45">
        {marginDots.map((d) => (
          <span
            key={`r-${d}`}
            className="w-1 h-1 rounded-full bg-[#C69F4E]"
          />
        ))}
      </div>

      {/* Dispersed 4-point and 6-point gold stars (echoing the hand-painted ceramic plate) */}
      <FourPointStar
        size={13}
        className="absolute top-[11%] left-[8%] star-twinkle"
      />
      <SixPointStar
        size={15}
        className="absolute top-[17%] right-[9%] star-twinkle opacity-70"
      />
      <FourPointStar
        size={10}
        className="absolute top-[42%] left-[5%] star-twinkle opacity-60"
      />
      <SixPointStar
        size={12}
        className="absolute top-[58%] right-[6%] star-twinkle opacity-65"
      />
      <FourPointStar
        size={14}
        className="absolute bottom-[16%] left-[10%] star-twinkle opacity-75"
      />
      <SixPointStar
        size={13}
        className="absolute bottom-[12%] right-[11%] star-twinkle opacity-65"
      />
    </div>
  );
};
