import React, { useState, useEffect } from 'react';
import type { WheelSegment } from '../types';

interface SpinWheelProps {
  segments: WheelSegment[];
  onSpinEnd?: () => void;
  winningIndex: number | null;
  spinning: boolean;
  size?: number;
}

export interface ParsedSegment {
  badge: string;
  title: string;
  subtitle?: string;
  iconType:
    | 'frame'
    | 'bogo'
    | 'discount15'
    | 'discount30'
    | 'branded'
    | 'blueray'
    | 'exchange'
    | 'drivesafe'
    | 'gift'
    | 'cash'
    | 'star';
}

/**
 * Smart formatter that extracts structured visual content
 * (badge, title, subtitle, icon) from promotional offer labels
 */
export function parseSegmentContent(label: string): ParsedSegment {
  const norm = label.trim().toLowerCase();

  // 1. Free Frame
  if (norm.includes('free frame')) {
    return {
      badge: 'FREE',
      title: 'FRAME',
      subtitle: 'EXCLUSIVE',
      iconType: 'frame',
    };
  }

  // 2. Buy One Get One (BOGO)
  if (norm.includes('buy one') || norm.includes('bogo') || norm.includes('get one')) {
    return {
      badge: 'BUY 1 GET 1',
      title: 'FREE',
      subtitle: 'SPECTACLE',
      iconType: 'bogo',
    };
  }

  // 3. 15% Offer on Spectical
  if (norm.includes('15%') || (norm.includes('15') && norm.includes('spectic'))) {
    return {
      badge: '15% OFF',
      title: 'SPECTACLES',
      subtitle: 'DISCOUNT',
      iconType: 'discount15',
    };
  }

  // 4. 30% Offer on Spectical
  if (norm.includes('30% offer on spectical') || (norm.includes('30%') && norm.includes('spectic'))) {
    return {
      badge: '30% OFF',
      title: 'SPECTACLES',
      subtitle: 'MEGA DEAL',
      iconType: 'discount30',
    };
  }

  // 5. 10% On Branded Frames
  if (norm.includes('branded') || (norm.includes('10%') && norm.includes('frame'))) {
    return {
      badge: '10% OFF',
      title: 'BRANDED',
      subtitle: 'FRAMES',
      iconType: 'branded',
    };
  }

  // 6. Free Blue Ray Protection Coating
  if (norm.includes('blue ray') || norm.includes('coating')) {
    return {
      badge: 'FREE',
      title: 'BLUE RAY',
      subtitle: 'PROTECTION',
      iconType: 'blueray',
    };
  }

  // 7. Old Frame Exchange Offer
  if (norm.includes('exchange') || norm.includes('old frame')) {
    return {
      badge: 'EXCHANGE',
      title: 'OLD FRAME',
      subtitle: 'SPECIAL VALUE',
      iconType: 'exchange',
    };
  }

  // 8. 30% Offer in Drive Safe Lens
  if (norm.includes('drive safe') || (norm.includes('30%') && norm.includes('lens'))) {
    return {
      badge: '30% OFF',
      title: 'DRIVE SAFE',
      subtitle: 'LENSES',
      iconType: 'drivesafe',
    };
  }

  // Fallbacks for generic prizes
  if (norm.includes('cash') || norm.includes('₹') || norm.includes('100')) {
    return {
      badge: '₹100',
      title: 'CASH',
      subtitle: 'REWARD',
      iconType: 'cash',
    };
  }

  if (norm.includes('gift') || norm.includes('surprise') || norm.includes('tote') || norm.includes('pillow') || norm.includes('jersey')) {
    const cleanWord = label.replace(/(gift|surprise)/gi, '').trim() || 'GIFT';
    return {
      badge: 'GIFT',
      title: cleanWord.toUpperCase(),
      subtitle: 'SURPRISE',
      iconType: 'gift',
    };
  }

  if (norm.includes('luck') || norm.includes('try') || norm.includes('next time')) {
    return {
      badge: 'TRY',
      title: 'AGAIN',
      subtitle: 'NEXT TIME',
      iconType: 'star',
    };
  }

  // Generic percentage or words
  const words = label.trim().split(/\s+/);
  if (words.length >= 2) {
    return {
      badge: words[0].toUpperCase(),
      title: words.slice(1, 3).join(' ').toUpperCase(),
      subtitle: words.length > 3 ? words.slice(3).join(' ').toUpperCase() : undefined,
      iconType: 'star',
    };
  }

  return {
    badge: 'PRIZE',
    title: label.toUpperCase(),
    iconType: 'star',
  };
}

// 8 Rich High-Contrast Slices Palette
const PALETTE = [
  '#E53E3E', // Red - Free Frame
  '#DD6B20', // Orange - Buy 1 Get 1
  '#D69E2E', // Gold - 15% Spectacles
  '#38A169', // Green - 30% Spectacles
  '#319795', // Teal - 10% Branded
  '#3182CE', // Blue - Blue Ray Coating
  '#805AD5', // Purple - Exchange
  '#D53F8C', // Pink - Drive Safe
];

const SpinWheel: React.FC<SpinWheelProps> = ({
  segments,
  onSpinEnd,
  winningIndex,
  spinning,
  size = 380,
}) => {
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [tickerActive, setTickerActive] = useState(false);

  const numSegments = Math.max(segments.length, 1);
  const segmentAngle = 360 / numSegments;
  const radius = size / 2;
  const center = radius;

  // Handle spin rotation targeting 12 o'clock needle
  useEffect(() => {
    if (spinning && winningIndex !== null) {
      setIsAnimating(true);
      setTickerActive(true);

      const currentRotationMod = rotation % 360;
      const targetWedgeAngle = (360 - winningIndex * segmentAngle) % 360;

      let delta = targetWedgeAngle - currentRotationMod;
      if (delta < 0) delta += 360;

      const fullRotations = 360 * 7; // 7 complete rounds for high excitement
      const finalRotation = rotation + fullRotations + delta;

      setRotation(finalRotation);
    }
  }, [spinning, winningIndex, numSegments, segmentAngle]);

  const handleTransitionEnd = () => {
    if (isAnimating) {
      setIsAnimating(false);
      setTickerActive(false);
      if (onSpinEnd) {
        onSpinEnd();
      }
    }
  };

  // Helper to construct slice SVG path centered from -angle/2 to +angle/2
  const getSlicePath = () => {
    const halfAngle = (segmentAngle / 2) * (Math.PI / 180);
    const x1 = center + radius * Math.sin(-halfAngle);
    const y1 = center - radius * Math.cos(-halfAngle);
    const x2 = center + radius * Math.sin(halfAngle);
    const y2 = center - radius * Math.cos(halfAngle);
    const largeArc = segmentAngle > 180 ? 1 : 0;
    return `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  const slicePath = getSlicePath();

  // Render dedicated crisp SVG graphic for each prize type
  const renderPrizeGraphic = (iconType: string, x: number, y: number) => {
    switch (iconType) {
      case 'frame':
        // Sleek optical spectacle frame with reflective lenses
        return (
          <g transform={`translate(${x - 17}, ${y - 9})`} className="drop-shadow-sm">
            {/* Left Frame Rim */}
            <rect x="0" y="2" width="14" height="12" rx="4" fill="#1A202C" stroke="#FFFFFF" strokeWidth="1.6" />
            <rect x="2" y="4" width="10" height="8" rx="2" fill="#E2E8F0" opacity="0.85" />
            {/* Lens Glare */}
            <line x1="3" y1="10" x2="8" y2="5" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
            {/* Bridge */}
            <path d="M14 6 Q17 3 20 6" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
            {/* Right Frame Rim */}
            <rect x="20" y="2" width="14" height="12" rx="4" fill="#1A202C" stroke="#FFFFFF" strokeWidth="1.6" />
            <rect x="22" y="4" width="10" height="8" rx="2" fill="#E2E8F0" opacity="0.85" />
            {/* Right Lens Glare */}
            <line x1="23" y1="10" x2="28" y2="5" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
            {/* Side Temples */}
            <path d="M0 5 L-3 7" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M34 5 L37 7" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        );

      case 'bogo':
        // Double frames + '1+1' badge
        return (
          <g transform={`translate(${x - 17}, ${y - 10})`} className="drop-shadow-sm">
            {/* Back Frame */}
            <rect x="5" y="0" width="11" height="9" rx="3" fill="#4A5568" stroke="#CBD5E0" strokeWidth="1.2" opacity="0.75" />
            <rect x="18" y="0" width="11" height="9" rx="3" fill="#4A5568" stroke="#CBD5E0" strokeWidth="1.2" opacity="0.75" />
            {/* Front Frame */}
            <rect x="0" y="6" width="12" height="11" rx="3" fill="#1A202C" stroke="#FFFFFF" strokeWidth="1.6" />
            <path d="M12 10 Q15 8 18 10" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
            <rect x="18" y="6" width="12" height="11" rx="3" fill="#1A202C" stroke="#FFFFFF" strokeWidth="1.6" />
            {/* 1+1 Mini Star Tag */}
            <circle cx="29" cy="4" r="5.5" fill="#FFE600" stroke="#744210" strokeWidth="1" />
            <text x="29" y="6.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#744210">1+1</text>
          </g>
        );

      case 'discount15':
        // Curved retail discount tag with '15%'
        return (
          <g transform={`translate(${x - 14}, ${y - 9})`} className="drop-shadow-sm">
            <path d="M0 3 L16 3 L26 11 L14 20 L0 20 Z" fill="#FFE600" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="5" cy="11.5" r="2" fill="#744210" />
            <text x="14.5" y="14" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#744210" fontFamily="sans-serif">
              15%
            </text>
          </g>
        );

      case 'discount30':
        // Big 30% starburst medallion
        return (
          <g transform={`translate(${x - 13}, ${y - 10})`} className="drop-shadow-sm">
            <circle cx="13" cy="10" r="10.5" fill="#FFE600" stroke="#FFFFFF" strokeWidth="1.6" />
            <circle cx="13" cy="10" r="8.5" fill="#B7791F" />
            <text x="13" y="13" textAnchor="middle" fontSize="8" fontWeight="900" fill="#FFFFFF" fontFamily="sans-serif">
              30%
            </text>
          </g>
        );

      case 'branded':
        // Royal Crown atop designer optical frames
        return (
          <g transform={`translate(${x - 16}, ${y - 10})`} className="drop-shadow-sm">
            {/* Golden Crown */}
            <path d="M6 5 L8 1 L16 4 L24 1 L26 5 Z" fill="#FFE600" stroke="#B7791F" strokeWidth="0.8" />
            <circle cx="8" cy="1" r="1" fill="#FFFFFF" />
            <circle cx="16" cy="4" r="1" fill="#FFFFFF" />
            <circle cx="24" cy="1" r="1" fill="#FFFFFF" />
            {/* Luxury Glasses */}
            <rect x="1" y="6" width="13" height="11" rx="3.5" fill="#1A202C" stroke="#FFE600" strokeWidth="1.5" />
            <path d="M14 10 Q16 8 18 10" fill="none" stroke="#FFE600" strokeWidth="1.5" />
            <rect x="18" y="6" width="13" height="11" rx="3.5" fill="#1A202C" stroke="#FFE600" strokeWidth="1.5" />
          </g>
        );

      case 'blueray':
        // Lens emitting protected blue ray barrier & sparkle
        return (
          <g transform={`translate(${x - 14}, ${y - 10})`} className="drop-shadow-sm">
            {/* Lens Circle */}
            <circle cx="14" cy="10" r="9" fill="#EBF8FF" stroke="#FFFFFF" strokeWidth="1.5" />
            {/* Blue Ray Shield Wave */}
            <path d="M7 6 Q14 2 21 6" fill="none" stroke="#00BFFF" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M9 10 Q14 7 19 10" fill="none" stroke="#3182CE" strokeWidth="1.8" strokeLinecap="round" />
            {/* Sparkle */}
            <path d="M21 4 L22 1 L23 4 L26 5 L23 6 L22 9 L21 6 L18 5 Z" fill="#FFE600" />
          </g>
        );

      case 'exchange':
        // Circular arrows around glasses (Exchange Offer)
        return (
          <g transform={`translate(${x - 14}, ${y - 9})`} className="drop-shadow-sm">
            {/* Arrows */}
            <path d="M4 10 A7 7 0 0 1 20 5" fill="none" stroke="#FFE600" strokeWidth="2" strokeLinecap="round" />
            <polygon points="20,1 24,6 18,7" fill="#FFE600" />
            <path d="M24 10 A7 7 0 0 1 8 15" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <polygon points="8,19 4,14 10,13" fill="#FFFFFF" />
            {/* Mini Glasses center */}
            <rect x="8" y="8" width="5" height="4" rx="1" fill="#1A202C" stroke="#FFFFFF" strokeWidth="0.8" />
            <rect x="15" y="8" width="5" height="4" rx="1" fill="#1A202C" stroke="#FFFFFF" strokeWidth="0.8" />
          </g>
        );

      case 'drivesafe':
        // Headlights / Night road driving optics
        return (
          <g transform={`translate(${x - 15}, ${y - 9})`} className="drop-shadow-sm">
            {/* Car silhouette */}
            <path d="M7 13 L9 8 L21 8 L23 13 Z" fill="#1A202C" stroke="#FFFFFF" strokeWidth="1.2" />
            {/* Headlight yellow beams */}
            <polygon points="7,12 0,7 0,16" fill="#FFE600" opacity="0.8" />
            <polygon points="23,12 30,7 30,16" fill="#FFE600" opacity="0.8" />
            {/* Lens circle outline */}
            <circle cx="15" cy="9" r="6" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
          </g>
        );

      case 'cash':
        // Cash note with ₹ currency symbol
        return (
          <g transform={`translate(${x - 14}, ${y - 8})`} className="drop-shadow-sm">
            <rect x="0" y="0" width="28" height="16" rx="2" fill="#22543D" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="14" cy="8" r="4.5" fill="#38A169" />
            <text x="14" y="11" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#FFFFFF">
              ₹
            </text>
          </g>
        );

      case 'gift':
        // 3D Gift box with golden bow
        return (
          <g transform={`translate(${x - 12}, ${y - 10})`} className="drop-shadow-sm">
            <rect x="2" y="7" width="20" height="13" rx="1" fill="#E53E3E" stroke="#FFFFFF" strokeWidth="1.2" />
            <rect x="0" y="4" width="24" height="4" rx="1" fill="#C53030" stroke="#FFFFFF" strokeWidth="1.2" />
            {/* Ribbon */}
            <rect x="10" y="4" width="4" height="16" fill="#FFE600" />
            {/* Bow */}
            <circle cx="9" cy="3" r="2.5" fill="none" stroke="#FFE600" strokeWidth="1.4" />
            <circle cx="15" cy="3" r="2.5" fill="none" stroke="#FFE600" strokeWidth="1.4" />
          </g>
        );

      default:
        // 5-Point Sparkling Golden Star
        return (
          <g transform={`translate(${x}, ${y})`} className="drop-shadow-sm">
            <polygon
              points="0,-9 2.7,-2.8 9.5,-2.8 4,1.4 6.1,8 0,3.8 -6.1,8 -4,1.4 -9.5,-2.8 -2.7,-2.8"
              fill="#FFE600"
              stroke="#FFFFFF"
              strokeWidth="1"
            />
          </g>
        );
    }
  };

  // Generate 24 casino perimeter bulbs
  const numBulbs = 24;
  const bulbRadius = radius - 6;

  return (
    <div className="relative inline-flex items-center justify-center p-2 select-none">
      {/* Outer Golden Ambient Glow Pulse */}
      <div
        className="absolute rounded-full pointer-events-none transition-all duration-700"
        style={{
          width: size + 36,
          height: size + 36,
          background: isAnimating
            ? 'radial-gradient(circle, rgba(230, 185, 77, 0.45) 0%, rgba(230, 185, 77, 0.15) 60%, transparent 80%)'
            : 'radial-gradient(circle, rgba(230, 185, 77, 0.25) 0%, transparent 70%)',
          boxShadow: isAnimating ? '0 0 45px rgba(230, 185, 77, 0.6)' : 'none',
        }}
      />

      {/* Outer Metallic Bezel Case */}
      <div
        className="rounded-full relative shadow-[0_16px_45px_rgba(0,0,0,0.7)] border-4 border-[#b89352]"
        style={{ width: size, height: size }}
      >
        {/* Physical Top Needle Pointer / Stopper */}
        <div
          className={`absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 pointer-events-none transform transition-transform duration-75 ${
            tickerActive ? 'animate-pointer-tick' : ''
          }`}
          style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.65))' }}
        >
          <div className="flex flex-col items-center">
            {/* Pointer pin head fixture */}
            <div className="w-6 h-3.5 bg-gradient-to-r from-[#d4af37] via-[#f9e498] to-[#aa771c] rounded-t-md border border-[#785412] shadow-inner" />
            {/* Sharp needle arrow */}
            <svg width="32" height="32" viewBox="0 0 32 32" className="overflow-visible">
              <defs>
                <linearGradient id="needleGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#991010" />
                  <stop offset="50%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#7f1d1d" />
                </linearGradient>
              </defs>
              <polygon
                points="16,32 3,0 29,0"
                fill="url(#needleGrad)"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="7" r="3.5" fill="#FFE600" stroke="#ffffff" strokeWidth="1.2" />
            </svg>
          </div>
        </div>

        {/* Rotating Wheel Container */}
        <div
          className="w-full h-full rounded-full overflow-hidden"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isAnimating
              ? 'transform 4.5s cubic-bezier(0.12, 0.8, 0.15, 1)'
              : 'none',
            transformOrigin: 'center center',
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="w-full h-full block"
          >
            <defs>
              {/* Gold Rim Gradient */}
              <radialGradient id="rimGradient" cx="50%" cy="50%" r="50%">
                <stop offset="85%" stopColor="#2D3748" />
                <stop offset="93%" stopColor="#D4AF37" />
                <stop offset="97%" stopColor="#FFF2B2" />
                <stop offset="100%" stopColor="#996515" />
              </radialGradient>

              {/* Hub Metallic Gold Gradient */}
              <linearGradient id="hubGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE082" />
                <stop offset="40%" stopColor="#D4AF37" />
                <stop offset="70%" stopColor="#AA771C" />
                <stop offset="100%" stopColor="#5E3F0A" />
              </linearGradient>

              {/* Hub Crimson Red Gradient */}
              <radialGradient id="hubRuby" cx="40%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#E53E3E" />
                <stop offset="65%" stopColor="#9B111E" />
                <stop offset="100%" stopColor="#580811" />
              </radialGradient>

              {/* Subtle Drop Shadow for Wheel Text */}
              <filter id="textGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="1.2" stdDeviation="1" floodColor="#000000" floodOpacity="0.85" />
              </filter>
            </defs>

            {/* Background Base */}
            <circle cx={center} cy={center} r={radius} fill="#1a202c" />

            {/* Slices */}
            {segments.map((seg, i) => {
              const segColor = seg.color || PALETTE[i % PALETTE.length];
              const rotationAngle = i * segmentAngle;
              const content = parseSegmentContent(seg.label);

              // Radial layout distances from center
              // Center is at y = center. Wedge apex is at center, base is at outer rim (y = center - radius).
              const iconY = center - radius * 0.77;
              const badgeY = center - radius * 0.58;
              const titleY = center - radius * 0.44;
              const subtitleY = center - radius * 0.33;

              const scale = Math.max(size / 380, 0.62);

              return (
                <g
                  key={i}
                  transform={`rotate(${rotationAngle}, ${center}, ${center})`}
                >
                  {/* Slice Wedge */}
                  <path
                    d={slicePath}
                    fill={segColor}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />

                  {/* Inner subtle divider sheen */}
                  <line
                    x1={center}
                    y1={center}
                    x2={center}
                    y2={center - radius}
                    stroke="rgba(255,255,255,0.25)"
                    strokeWidth="1"
                  />

                  {/* 1. Prize Image / Graphic Icon */}
                  <g transform={`translate(${center}, ${iconY}) scale(${scale}) translate(${-center}, ${-iconY})`}>
                    {renderPrizeGraphic(content.iconType, center, iconY)}
                  </g>

                  {/* 2. Highlight Badge (e.g. FREE / 15% OFF / 30% OFF / BUY 1 GET 1) */}
                  <text
                    x={center}
                    y={badgeY}
                    fill="#FFE600"
                    fontSize={(numSegments > 10 ? 10.5 : 12) * scale}
                    fontWeight="900"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    filter="url(#textGlow)"
                    style={{
                      fontFamily: '"Poppins", "Inter", sans-serif',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {content.badge}
                  </text>

                  {/* 3. Main Title (e.g. FRAME / SPECTACLES / BRANDED / BLUE RAY) */}
                  <text
                    x={center}
                    y={titleY}
                    fill="#FFFFFF"
                    fontSize={(numSegments > 10 ? 8.5 : 10) * scale}
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    filter="url(#textGlow)"
                    style={{
                      fontFamily: '"Poppins", "Inter", sans-serif',
                      letterSpacing: '0.03em',
                    }}
                  >
                    {content.title}
                  </text>

                  {/* 4. Subtitle (e.g. PROTECTION / MEGA DEAL / EXCLUSIVE) */}
                  {content.subtitle && (
                    <text
                      x={center}
                      y={subtitleY}
                      fill="#FFFFFF"
                      opacity="0.88"
                      fontSize={(numSegments > 10 ? 7 : 8) * scale}
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      filter="url(#textGlow)"
                      style={{
                        fontFamily: '"Poppins", "Inter", sans-serif',
                        letterSpacing: '0.06em',
                      }}
                    >
                      {content.subtitle}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Casino Perimeter LED Bulbs */}
            {Array.from({ length: numBulbs }).map((_, idx) => {
              const angleRad = (idx * (360 / numBulbs) * Math.PI) / 180;
              const bx = center + bulbRadius * Math.sin(angleRad);
              const by = center - bulbRadius * Math.cos(angleRad);
              const isAlternate = idx % 2 === 0;

              return (
                <g key={`bulb-${idx}`}>
                  {/* Bulb casing */}
                  <circle
                    cx={bx}
                    cy={by}
                    r={3.8}
                    fill={isAnimating && isAlternate ? '#FFE600' : isAlternate ? '#FFFFFF' : '#FFD700'}
                    stroke="#5E3F0A"
                    strokeWidth="1"
                    style={{
                      filter: isAnimating
                        ? 'drop-shadow(0 0 4px #FFE600)'
                        : 'drop-shadow(0 0 2px rgba(255,255,255,0.7))',
                    }}
                  />
                  {/* Bulb core glow */}
                  <circle
                    cx={bx - 0.8}
                    cy={by - 0.8}
                    r={1.2}
                    fill="#FFFFFF"
                  />
                </g>
              );
            })}

            {/* Central Wheel Hub / Emblem */}
            {/* Layer 1: Outer 3D Gold Bezel Ring */}
            <circle
              cx={center}
              cy={center}
              r={radius * 0.24}
              fill="url(#hubGold)"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.65))' }}
            />

            {/* Layer 2: Embossed Gold Studs on Hub */}
            {Array.from({ length: 8 }).map((_, sIdx) => {
              const sAngle = (sIdx * 45 * Math.PI) / 180;
              const sx = center + radius * 0.205 * Math.sin(sAngle);
              const sy = center - radius * 0.205 * Math.cos(sAngle);
              return (
                <circle
                  key={`hub-stud-${sIdx}`}
                  cx={sx}
                  cy={sy}
                  r={1.8}
                  fill="#FFFFFF"
                  stroke="#785412"
                  strokeWidth="0.6"
                />
              );
            })}

            {/* Layer 3: Deep Ruby Enamel Medallion */}
            <circle
              cx={center}
              cy={center}
              r={radius * 0.17}
              fill="url(#hubRuby)"
              stroke="#FFE600"
              strokeWidth="1.8"
            />

            {/* Layer 4: Store Branding & Eyeglasses Icon */}
            <g transform={`translate(${center - 13}, ${center - 11})`}>
              {/* Mini optical glasses in center */}
              <rect x="0" y="2" width="10" height="8" rx="2.5" fill="none" stroke="#FFE600" strokeWidth="1.6" />
              <path d="M10 5 Q13 3 16 5" fill="none" stroke="#FFE600" strokeWidth="1.6" />
              <rect x="16" y="2" width="10" height="8" rx="2.5" fill="none" stroke="#FFE600" strokeWidth="1.6" />
              {/* Lens shine */}
              <line x1="2" y1="7" x2="6" y2="3" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
              <line x1="18" y1="7" x2="22" y2="3" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
            </g>

            {/* 'SPIN' Golden Word */}
            <text
              x={center}
              y={center + 12}
              textAnchor="middle"
              fill="#FFE600"
              fontSize="9"
              fontWeight="900"
              letterSpacing="0.1em"
              style={{
                fontFamily: '"Poppins", sans-serif',
                filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.9))',
              }}
            >
              SPIN
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default SpinWheel;
