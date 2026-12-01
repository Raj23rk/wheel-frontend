import React, { useState } from 'react';
import { FiX, FiGift } from 'react-icons/fi';

interface ChristmasProps {
  enabled: boolean;
  onSpinClick?: () => void;
}

const SNOWFLAKES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 5.6 + (i % 3) * 1.8) % 98}%`,
  size: `${11 + (i % 4) * 4}px`,
  duration: `${8.5 + (i % 5) * 2.2}s`,
  delay: `${(i % 6) * 1.1}s`,
  char: i % 3 === 0 ? '❄️' : i % 3 === 1 ? '❅' : '✦',
}));

const FALLING_GIFTS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.2 + 2.5) % 95}%`,
  size: `${20 + (i % 3) * 6}px`,
  duration: `${9 + (i % 5) * 2.4}s`,
  delay: `${(i % 7) * 1.3}s`,
  char:
    i % 5 === 0
      ? '🎁'
      : i % 5 === 1
      ? '🎄'
      : i % 5 === 2
      ? '🎁'
      : i % 5 === 3
      ? '🔔'
      : '⭐',
}));

const LIGHT_COLORS = ['#ef4444', '#38bdf8', '#facc15', '#22c55e', '#ffffff', '#f43f5e'];

export const SnowfallOverlay: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  if (!enabled) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden" aria-hidden="true">
      {/* Gentle Snowflakes */}
      {SNOWFLAKES.map((flake) => (
        <span
          key={`snow-${flake.id}`}
          className="snowflake-item drop-shadow-[0_0_6px_rgba(186,230,253,0.85)]"
          style={{
            left: flake.left,
            fontSize: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        >
          {flake.char}
        </span>
      ))}

      {/* Falling Christmas Gifts & Festive Icons (Top to Bottom) */}
      {FALLING_GIFTS.map((gift) => (
        <span
          key={`gift-${gift.id}`}
          className="gift-fall-item drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
          style={{
            left: gift.left,
            fontSize: gift.size,
            animationDuration: gift.duration,
            animationDelay: gift.delay,
          }}
        >
          {gift.char}
        </span>
      ))}
    </div>
  );
};

export const ChristmasGarland: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  if (!enabled) return null;

  return (
    <div className="relative bg-gradient-to-r from-red-700 via-emerald-700 to-sky-700 text-white py-2 px-4 border-b border-white/20 shadow-md overflow-hidden z-30">
      {/* Twinkling fairy light dots */}
      <div className="flex justify-between items-center max-w-7xl mx-auto gap-3">
        <div className="hidden md:flex items-center gap-2">
          {LIGHT_COLORS.map((color, idx) => (
            <span
              key={idx}
              className="w-2.5 h-2.5 rounded-full animate-twinkle shadow-sm"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 8px ${color}`,
                animationDelay: `${idx * 0.22}s`,
              }}
            />
          ))}
        </div>

        <p className="text-center text-[11px] sm:text-sm font-bold tracking-wide flex-1 leading-snug">
          🎅 கிறிஸ்துமஸ் தாத்தா சிறப்பு கொண்டாட்டம்!{' '}
          <span className="text-yellow-300">Merry Christmas Mode</span> — Spin &amp; Win Festive Offers! 🎄🎁
        </p>

        <div className="hidden md:flex items-center gap-2">
          {LIGHT_COLORS.slice()
            .reverse()
            .map((color, idx) => (
              <span
                key={idx}
                className="w-2.5 h-2.5 rounded-full animate-twinkle shadow-sm"
                style={{
                  backgroundColor: color,
                  boxShadow: `0 0 8px ${color}`,
                  animationDelay: `${idx * 0.25}s`,
                }}
              />
            ))}
        </div>
      </div>
    </div>
  );
};

export const ChristmasThathaMascot: React.FC<ChristmasProps> = ({ enabled, onSpinClick }) => {
  const [minimized, setMinimized] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  );

  if (!enabled) return null;

  if (minimized) {
    return (
      <button
        onClick={() => setMinimized(false)}
        className="fixed bottom-5 right-5 z-40 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white px-4 py-2.5 rounded-full shadow-2xl border-2 border-white flex items-center gap-2 text-xs font-extrabold animate-bounce cursor-pointer"
        title="Show Christmas Thatha"
      >
        <span className="text-lg">🎅</span>
        <span>Christmas Thatha</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-end gap-2 max-w-[310px] sm:max-w-sm">
      {/* Custom SVG Christmas Thatha wearing Optical Glasses */}
      <div className="relative shrink-0 animate-santa-bounce cursor-pointer" onClick={onSpinClick}>
        <svg
          width="92"
          height="104"
          viewBox="0 0 110 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
        >
          {/* Gift Sack behind */}
          <ellipse cx="22" cy="86" rx="16" ry="20" fill="#92400E" stroke="#F59E0B" strokeWidth="2" />
          <path d="M16 68 L28 68 L25 60 L19 60 Z" fill="#FACC15" />

          {/* Red Coat Body */}
          <path d="M26 112 C26 82, 84 82, 84 112 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          {/* White Coat Center Trim & Belt */}
          <rect x="51" y="84" width="8" height="28" fill="#FFFFFF" rx="2" />
          <rect x="28" y="96" width="54" height="7" fill="#1E293B" rx="2" />
          <rect x="49" y="95" width="12" height="9" fill="#FACC15" rx="2" stroke="#B45309" strokeWidth="1.5" />

          {/* Waving Arm */}
          <g className="animate-santa-wave">
            <path d="M78 86 Q96 70 94 56" stroke="#DC2626" strokeWidth="11" strokeLinecap="round" />
            <circle cx="94" cy="54" r="6.5" fill="#FFFFFF" />
            <circle cx="94" cy="50" r="5" fill="#FDBA74" />
          </g>

          {/* Head */}
          <circle cx="55" cy="54" r="21" fill="#FED7AA" />
          {/* Rosy Cheeks */}
          <circle cx="42" cy="57" r="3.5" fill="#FCA5A5" opacity="0.8" />
          <circle cx="68" cy="57" r="3.5" fill="#FCA5A5" opacity="0.8" />

          {/* Fluffy White Beard & Mustache */}
          <path
            d="M34 57 C34 78, 45 92, 55 92 C65 92, 76 78, 76 57 C70 62, 62 63, 55 62 C48 63, 40 62, 34 57 Z"
            fill="#FFFFFF"
            stroke="#E2E8F0"
            strokeWidth="1.5"
          />
          <path d="M43 60 Q49 56 55 60 Q61 56 67 60" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />

          {/* Eyes */}
          <circle cx="47" cy="49" r="2.2" fill="#0F172A" />
          <circle cx="63" cy="49" r="2.2" fill="#0F172A" />

          {/* Stylish Sky-Blue Optical Eyeglasses (Brand Signature!) */}
          <rect x="39" y="43" width="14" height="11" rx="3.5" fill="#38BDF8" fillOpacity="0.25" stroke="#0284C7" strokeWidth="2.4" />
          <rect x="57" y="43" width="14" height="11" rx="3.5" fill="#38BDF8" fillOpacity="0.25" stroke="#0284C7" strokeWidth="2.4" />
          <line x1="53" y1="48" x2="57" y2="48" stroke="#0284C7" strokeWidth="2.4" />
          <line x1="35" y1="48" x2="39" y2="48" stroke="#0284C7" strokeWidth="2" />
          <line x1="71" y1="48" x2="75" y2="48" stroke="#0284C7" strokeWidth="2" />

          {/* Nose */}
          <circle cx="55" cy="54" r="3.2" fill="#FB7185" />

          {/* Santa Hat */}
          <path d="M33 40 C35 16, 62 12, 82 26 C72 28, 74 36, 77 40 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
          {/* Hat White Trim */}
          <rect x="31" y="36" width="48" height="9" rx="4.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
          {/* Hat Pom-Pom */}
          <circle cx="84" cy="27" r="6" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Speech Bubble */}
      <div className="relative bg-white text-slate-900 rounded-2xl p-3.5 shadow-2xl border-2 border-sky-400 animate-fade-in">
        <button
          onClick={() => setMinimized(true)}
          aria-label="Minimize Christmas Thatha"
          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-800 text-white hover:bg-red-600 flex items-center justify-center shadow text-xs cursor-pointer"
        >
          <FiX className="w-3.5 h-3.5" />
        </button>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-wider">
              🎄 Christmas Thatha
            </span>
            <span className="text-[10px] font-bold text-sky-600">THE EYE LAND</span>
          </div>
          <p className="text-xs font-extrabold text-slate-800 leading-snug">
            Ho Ho Ho! கிறிஸ்துமஸ் தாத்தா சிறப்பு பரிசு!
          </p>
          <p className="text-[11px] text-slate-600 leading-snug">
            Spin our Lucky Wheel for <strong className="text-sky-700">Free Frames</strong> &amp; <strong className="text-red-600">30% Christmas Offer</strong>!
          </p>
          {onSpinClick && (
            <button
              onClick={onSpinClick}
              className="mt-1 w-full bg-gradient-to-r from-red-600 via-red-500 to-sky-600 hover:brightness-110 text-white text-[11px] font-black py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow transition-all cursor-pointer"
            >
              <FiGift className="w-3.5 h-3.5" />
              <span>Spin &amp; Win Christmas Gift</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
