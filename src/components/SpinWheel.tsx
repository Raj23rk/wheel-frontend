import React, { useState, useEffect, useRef } from 'react';
import { FiEye } from 'react-icons/fi';
import type { WheelSegment } from '../types';

interface SpinWheelProps {
  segments: WheelSegment[];
  onSpinEnd?: () => void;
  winningIndex: number | null;
  spinning: boolean;
  size?: number;
}

// Map label to suitable visual emoji icon
const getSegmentIcon = (label: string): string => {
  const l = label.toLowerCase();
  if (l.includes('pillow') || l.includes('mask') || l.includes('sleep')) return '🛏️';
  if (l.includes('tote') || l.includes('bag')) return '👜';
  if (l.includes('cash') || l.includes('₹') || l.includes('money') || l.includes('100') || l.includes('500') || l.includes('1000')) return '💵';
  if (l.includes('jersey') || l.includes('shirt') || l.includes('cloth')) return '👕';
  if (l.includes('try') || l.includes('again') || l.includes('spin again')) return '🔄';
  if (l.includes('luck') || l.includes('next time') || l.includes('sorry')) return '😢';
  if (l.includes('surprise') || l.includes('gift') || l.includes('prize') || l.includes('freebie')) return '🎁';
  if (l.includes('frame') || l.includes('glasses') || l.includes('sunglass') || l.includes('sun')) return '🕶️';
  if (l.includes('lens') || l.includes('kit') || l.includes('clean')) return '🧼';
  if (l.includes('checkup') || l.includes('test') || l.includes('eye')) return '👁️';
  if (l.includes('off') || l.includes('%') || l.includes('discount')) return '🏷️';
  return '⭐';
};

// Vibrant palette matching real prize wheels
const DEFAULT_PALETTE = [
  '#d97706', // Warm Amber
  '#059669', // Emerald Green
  '#7c3aed', // Purple
  '#dc2626', // Crimson Red
  '#0284c7', // Ocean Blue
  '#db2777', // Pink / Magenta
  '#ea580c', // Orange
  '#16a34a', // Bright Green
  '#9333ea', // Violet
  '#0891b2', // Cyan Teal
  '#ca8a04', // Gold
  '#be123c', // Rose Red
];

const SpinWheel: React.FC<SpinWheelProps> = ({
  segments,
  onSpinEnd,
  winningIndex,
  spinning,
  size = 340,
}) => {
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [tickerActive, setTickerActive] = useState(false);

  const numSegments = Math.max(segments.length, 1);
  const segmentAngle = 360 / numSegments;
  const radius = size / 2;
  const center = radius;

  // Track winningIndex changes when spinning is active
  useEffect(() => {
    if (spinning && winningIndex !== null) {
      setIsAnimating(true);
      setTickerActive(true);

      // Target calculation:
      // Pointer is at 12 o'clock (0° / top).
      // Segment `i` starts at -segmentAngle/2 and ends at +segmentAngle/2 relative to its radial center.
      // Segment `i` radial center is at angle = i * segmentAngle.
      // Clockwise rotation to place segment `winningIndex` at top:
      // (360 - winningIndex * segmentAngle) % 360
      const currentRotationMod = rotation % 360;
      const targetWedgeAngle = (360 - (winningIndex * segmentAngle)) % 360;
      
      // Calculate delta to reach target + 6 to 8 full spins for excitement
      let delta = targetWedgeAngle - currentRotationMod;
      if (delta < 0) delta += 360;
      
      const fullRotations = 360 * 7; // 7 complete rounds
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

  // Dynamic font sizing
  const fontSize = numSegments > 12 ? 9 : numSegments > 8 ? 10 : 12;

  return (
    <div className="relative inline-flex items-center justify-center p-3 select-none">
      {/* Outer Golden Ambient Glow */}
      <div
        className="absolute rounded-full pointer-events-none transition-all duration-700"
        style={{
          width: size + 36,
          height: size + 36,
          background: isAnimating
            ? 'radial-gradient(circle, rgba(230, 185, 77, 0.4) 0%, rgba(230, 185, 77, 0.1) 60%, transparent 80%)'
            : 'radial-gradient(circle, rgba(230, 185, 77, 0.25) 0%, transparent 70%)',
          boxShadow: isAnimating ? '0 0 35px rgba(230, 185, 77, 0.5)' : 'none',
        }}
      />

      {/* Outer Metallic Rim Border with Shadow */}
      <div
        className="rounded-full relative shadow-[0_12px_40px_rgba(0,0,0,0.6)] border-4 border-[#e6b94d]"
        style={{ width: size, height: size }}
      >
        {/* Physical Top Pointer / Stopper */}
        <div
          className={`absolute -top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none transform transition-transform duration-75 ${
            tickerActive ? 'animate-bounce' : ''
          }`}
          style={{ filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.6))' }}
        >
          <div className="flex flex-col items-center">
            {/* Pointer pin head */}
            <div className="w-5 h-3 bg-[#e6b94d] rounded-t-md border border-[#975a16]" />
            {/* Pointer sharp needle */}
            <svg width="28" height="28" viewBox="0 0 28 28" className="overflow-visible">
              <polygon
                points="14,28 3,0 25,0"
                fill="#b81414"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="14" cy="7" r="3" fill="#ffffff" />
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
            {/* Background Circle */}
            <circle cx={center} cy={center} r={radius} fill="#1e293b" />

            {/* Render Each Wheel Segment */}
            {segments.map((seg, i) => {
              const segColor = seg.color || DEFAULT_PALETTE[i % DEFAULT_PALETTE.length];
              const rotationAngle = i * segmentAngle;
              const icon = getSegmentIcon(seg.label);

              return (
                <g
                  key={i}
                  transform={`rotate(${rotationAngle}, ${center}, ${center})`}
                >
                  {/* Slice Wedge */}
                  <path
                    d={slicePath}
                    fill={segColor}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />

                  {/* Outer Rim Pin/Stud */}
                  <circle
                    cx={center}
                    cy={center - radius + 7}
                    r={2.5}
                    fill="#ffffff"
                    stroke="#b38728"
                    strokeWidth="1"
                  />

                  {/* Segment Icon / Image at the Outer Edge */}
                  <text
                    x={center}
                    y={center - radius + 28}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={numSegments > 10 ? 15 : 18}
                    style={{
                      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))',
                    }}
                  >
                    {icon}
                  </text>

                  {/* Straight Radial Text (Written straight outwards along the slice) */}
                  <text
                    x={center}
                    y={center - radius * 0.52}
                    fill="#ffffff"
                    fontSize={fontSize}
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(90, ${center}, ${center - radius * 0.52})`}
                    style={{
                      fontFamily: '"Poppins", "Inter", sans-serif',
                      textShadow: '0 1px 3px rgba(0,0,0,0.8), 0 0 2px rgba(0,0,0,0.9)',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {seg.label.length > 15 ? seg.label.substring(0, 13) + '…' : seg.label}
                  </text>
                </g>
              );
            })}

            {/* Central Wheel Hub / Emblem (Matching Photo Red Brand Emblem) */}
            <circle
              cx={center}
              cy={center}
              r={radius * 0.22}
              fill="#b81414"
              stroke="#ffffff"
              strokeWidth="3"
              style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))' }}
            />
            <circle
              cx={center}
              cy={center}
              r={radius * 0.17}
              fill="#991010"
              stroke="#e6b94d"
              strokeWidth="2"
            />
            {/* Center Logo Icon */}
            <g transform={`translate(${center - 12}, ${center - 12})`}>
              <FiEye className="w-6 h-6 text-white drop-shadow" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default SpinWheel;
