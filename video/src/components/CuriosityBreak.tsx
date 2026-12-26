import React from "react";
import { clamp } from "../utils/math";

/**
 * 4-second dramatic Curiosity Break suspense scene.
 * Dark screen, subtle heartbeat ring pulse, giant looming shadow & glowing eyes,
 * and bold Devanagari text: "पर असली रहस्य अभी बाकी है..."
 * Rendered gracefully over the audio timeline without cutting or altering the voice.
 */
export const CuriosityBreak: React.FC<{
  progress: number; // 0..1 across the 4-second window
  frame: number;
}> = ({ progress, frame }) => {
  if (progress <= 0 || progress >= 1) return null;

  // Fade in fast (0..0.12), hold (0.12..0.86), fade out (0.86..1.0)
  const fade =
    progress < 0.12
      ? progress / 0.12
      : progress > 0.86
        ? (1 - progress) / 0.14
        : 1;

  // Double-beat heartbeat rhythm (~1.0 Hz lub-dub)
  const beatPhase = (progress * 4.0) % 1;
  const lub = Math.exp(-Math.pow((beatPhase - 0.12) / 0.06, 2));
  const dub = 0.65 * Math.exp(-Math.pow((beatPhase - 0.28) / 0.055, 2));
  const heart = lub + dub;

  // Slight dramatic text tremble on heartbeat peaks
  const shake = heart * 3.5 * Math.sin(frame * 2.3);
  const textFade = clamp((progress - 0.1) / 0.18);
  const eyesOpen = clamp((progress - 0.08) / 0.2);

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none",
        opacity: fade,
      }}
    >
      <defs>
        <radialGradient id="suspensePulse" cx="50%" cy="46%" r={`${46 + heart * 14}%`}>
          <stop offset="0%" stopColor={`rgba(115, 22, 9, ${0.95 + heart * 0.04})`} />
          <stop offset="55%" stopColor="rgba(16, 4, 2, 0.985)" />
          <stop offset="100%" stopColor="rgba(2, 1, 1, 1)" />
        </radialGradient>
        <filter id="eyeGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation={8} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Deep darkness with pulsing crimson heartbeat center */}
      <rect x={0} y={0} width={1920} height={1080} fill="url(#suspensePulse)" />

      {/* Giant looming shadow silhouette of Hanuman's cosmic form */}
      <g
        transform={`translate(960, ${600 - progress * 24}) scale(${1.15 + heart * 0.04})`}
        opacity={0.42}
      >
        <path
          d="M -320,420 C -340,120 -260,-120 -180,-180 C -110,-280 -50,-390 0,-460 C 50,-390 110,-280 180,-180 C 260,-120 340,120 320,420 Z"
          fill="#050201"
          stroke="rgba(255, 110, 35, 0.22)"
          strokeWidth={3}
        />
      </g>

      {/* Glowing ancient eyes emerging from darkness */}
      <g transform="translate(960, 410)" filter="url(#eyeGlow)" opacity={eyesOpen * (0.85 + 0.15 * heart)}>
        <path
          d={`M -115,0 Q -72,${-26 * eyesOpen} -28,0 Q -72,${14 * eyesOpen} -115,0 Z`}
          fill="#ffaa2b"
        />
        <ellipse cx={-72} cy={-2} rx={10} ry={10 * eyesOpen} fill="#160502" />
        <path
          d={`M 28,0 Q 72,${-26 * eyesOpen} 115,0 Q 72,${14 * eyesOpen} 28,0 Z`}
          fill="#ffaa2b"
        />
        <ellipse cx={72} cy={-2} rx={10} ry={10 * eyesOpen} fill="#160502" />
      </g>

      {/* Subtle pulsing ring */}
      <circle
        cx={960}
        cy={480}
        r={240 + heart * 95}
        fill="none"
        stroke="#ff7a29"
        strokeWidth={2}
        opacity={0.18 + heart * 0.28}
      />

      {/* Dramatic suspense Devanagari caption */}
      <g transform={`translate(${960 + shake}, 625)`} opacity={textFade}>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fill="#ffe6b0"
          fontFamily="'Noto Serif Devanagari', 'Noto Sans Devanagari', serif"
          fontSize={64}
          fontWeight={700}
          style={{
            filter: "drop-shadow(0 0 24px rgba(255, 110, 20, 0.75))",
          }}
        >
          पर असली रहस्य अभी बाकी है...
        </text>
      </g>
    </svg>
  );
};
