import React from "react";
import { lampFlicker } from "../utils/math";

const DiyaFlame: React.FC<{ x: number; y: number; frame: number; phase: number }> = ({
  x,
  y,
  frame,
  phase,
}) => {
  const f = lampFlicker(frame + phase * 13, 1.35);
  const sway = Math.sin(frame * 0.14 + phase) * 2.2;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Soft warm halo */}
      <circle cx={sway * 0.5} cy={-16} r={34 * f} fill="rgba(255, 195, 75, 0.22)" />
      <circle cx={sway * 0.5} cy={-14} r={18 * f} fill="rgba(255, 220, 120, 0.42)" />
      {/* Clay lamp bowl */}
      <path
        d="M -20,2 Q -18,13 0,13 Q 18,13 20,2 Q 8,-1 0,2 Q -8,-1 -20,2 Z"
        fill="#1a0904"
        stroke="#8d4b18"
        strokeWidth={1.3}
      />
      <ellipse cx={0} cy={2} rx={16} ry={3.5} fill="#c46d1f" opacity={0.6} />
      {/* Flame */}
      <path
        d={`M 0,1 C -7,-7 -5,-19 ${sway},${-28 * f} C 5,-19 7,-7 0,1 Z`}
        fill="#ff9e1b"
      />
      <path
        d={`M 0,0 C -3.5,-5 -2.5,-13 ${sway * 0.6},${-19 * f} C 2.5,-13 3.5,-5 0,0 Z`}
        fill="#fff3b5"
      />
    </g>
  );
};

export const StageFrame: React.FC<{ frame: number }> = ({ frame }) => {
  // Subtle hanging tassel sway
  const tasselSway = (idx: number) => Math.sin(frame * 0.045 + idx * 0.8) * 3.5;

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
    >
      <defs>
        <linearGradient id="woodBorder" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#090302" />
          <stop offset="50%" stopColor="#1b0a04" />
          <stop offset="100%" stopColor="#090302" />
        </linearGradient>
        <linearGradient id="goldTrim" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#d99a3e" />
          <stop offset="50%" stopColor="#8c5419" />
          <stop offset="100%" stopColor="#4f290a" />
        </linearGradient>
      </defs>

      {/* Left & Right ornate theater pillars */}
      <rect x={0} y={0} width={54} height={1080} fill="url(#woodBorder)" />
      <rect x={1866} y={0} width={54} height={1080} fill="url(#woodBorder)" />
      <line x1={54} y1={0} x2={54} y2={1080} stroke="#8f551a" strokeWidth={2.5} opacity={0.7} />
      <line x1={1866} y1={0} x2={1866} y2={1080} stroke="#8f551a" strokeWidth={2.5} opacity={0.7} />

      {/* Subtle carved diamond lattice along pillars */}
      {Array.from({ length: 13 }).map((_, i) => {
        const cy = 90 + i * 74;
        return (
          <g key={i} opacity={0.42}>
            <polygon
              points={`27,${cy - 18} 39,${cy} 27,${cy + 18} 15,${cy}`}
              fill="none"
              stroke="#c98632"
              strokeWidth={1.6}
            />
            <circle cx={27} cy={cy} r={3.5} fill="#c98632" />
            <polygon
              points={`1893,${cy - 18} 1905,${cy} 1893,${cy + 18} 1881,${cy}`}
              fill="none"
              stroke="#c98632"
              strokeWidth={1.6}
            />
            <circle cx={1893} cy={cy} r={3.5} fill="#c98632" />
          </g>
        );
      })}

      {/* Top carved scalloped arch border */}
      <path
        d="M 0,0 L 1920,0 L 1920,56 Q 1780,82 1640,56 Q 1480,86 1320,54 Q 1140,86 960,50 Q 780,86 600,54 Q 440,86 280,56 Q 140,82 0,56 Z"
        fill="#0c0402"
      />
      <path
        d="M 54,56 Q 170,80 280,56 Q 440,86 600,54 Q 780,86 960,50 Q 1140,86 1320,54 Q 1480,86 1640,56 Q 1750,80 1866,56"
        fill="none"
        stroke="url(#goldTrim)"
        strokeWidth={3}
        opacity={0.85}
      />

      {/* Tiny lotus emblem at top center */}
      <g transform="translate(960, 40)">
        <path
          d="M 0,-18 C 8,-6 10,8 0,18 C -10,8 -8,-6 0,-18 Z"
          fill="#d99a3e"
          opacity={0.85}
        />
        <path
          d="M -18,-4 C -8,-4 0,4 0,14 C -10,12 -18,4 -18,-4 Z"
          fill="#a96923"
          opacity={0.85}
        />
        <path
          d="M 18,-4 C 8,-4 0,4 0,14 C 10,12 18,4 18,-4 Z"
          fill="#a96923"
          opacity={0.85}
        />
        <circle cx={0} cy={4} r={3.5} fill="#140703" />
      </g>

      {/* Hanging golden decorative beads / small bells along top */}
      {[160, 360, 560, 760, 1160, 1360, 1560, 1760].map((hx, idx) => {
        const sw = tasselSway(idx);
        return (
          <g key={idx} transform={`translate(${hx}, 58) rotate(${sw})`} opacity={0.75}>
            <line x1={0} y1={0} x2={0} y2={24} stroke="#c88732" strokeWidth={1.6} />
            <path d="M -5,24 L 5,24 L 8,34 L -8,34 Z" fill="#180803" stroke="#c88732" strokeWidth={1.3} />
            <circle cx={0} cy={36} r={2.5} fill="#f0b64f" />
          </g>
        );
      })}

      {/* Bottom stage ledge */}
      <rect x={0} y={1026} width={1920} height={54} fill="#0c0402" />
      <line x1={54} y1={1026} x2={1866} y2={1026} stroke="#9b5c1d" strokeWidth={2.5} opacity={0.75} />

      {/* Flickering traditional oil diyas along bottom corners */}
      <DiyaFlame x={115} y={1018} frame={frame} phase={0.2} />
      <DiyaFlame x={190} y={1021} frame={frame} phase={1.7} />
      <DiyaFlame x={1730} y={1021} frame={frame} phase={2.9} />
      <DiyaFlame x={1805} y={1018} frame={frame} phase={4.1} />

      {/* Subtle inner corner filigree brackets */}
      <g stroke="#b87628" strokeWidth={2} fill="none" opacity={0.55}>
        <path d="M 68,90 L 68,140 M 68,90 L 118,90" />
        <path d="M 1852,90 L 1852,140 M 1852,90 L 1802,90" />
        <path d="M 68,1012 L 68,962 M 68,1012 L 118,1012" />
        <path d="M 1852,1012 L 1852,962 M 1852,1012 L 1802,1012" />
      </g>
    </svg>
  );
};
