import React, { useMemo } from "react";
import { lampFlicker, seededRandom } from "../utils/math";

export type MoodPalette =
  | "warm"      // classic glowing amber-orange-brown
  | "dawn"      // bright golden-orange solar sky
  | "storm"     // dark burnt-copper thunder mood
  | "ocean"     // deep amber-teal horizon with golden reflection
  | "garden"    // soft honey-amber with gentle sage shadow tint
  | "forest"    // deep bronze-amber forest twilight
  | "temple"    // radiant saffron-gold sacred glow
  | "dark";     // suspense obsidian-crimson dim glow

const PALETTES: Record<
  MoodPalette,
  { core: string; mid: string; outer: string; edge: string; rayColor: string }
> = {
  warm: {
    core: "#ffcb6b",
    mid: "#e07a22",
    outer: "#7c320d",
    edge: "#1f0b04",
    rayColor: "rgba(255, 215, 130, 0.14)",
  },
  dawn: {
    core: "#ffe296",
    mid: "#ee851c",
    outer: "#8e3408",
    edge: "#260c03",
    rayColor: "rgba(255, 232, 160, 0.22)",
  },
  storm: {
    core: "#e89a45",
    mid: "#8a3c16",
    outer: "#3a170a",
    edge: "#0e0503",
    rayColor: "rgba(255, 190, 110, 0.1)",
  },
  ocean: {
    core: "#ffd078",
    mid: "#c96e26",
    outer: "#582c16",
    edge: "#130b08",
    rayColor: "rgba(255, 220, 150, 0.15)",
  },
  garden: {
    core: "#f7c96d",
    mid: "#b96d22",
    outer: "#533112",
    edge: "#140b05",
    rayColor: "rgba(255, 228, 155, 0.16)",
  },
  forest: {
    core: "#ebad54",
    mid: "#9e4d18",
    outer: "#451e0b",
    edge: "#110703",
    rayColor: "rgba(255, 200, 120, 0.12)",
  },
  temple: {
    core: "#ffe7a3",
    mid: "#e67c1e",
    outer: "#752b09",
    edge: "#1a0902",
    rayColor: "rgba(255, 236, 170, 0.24)",
  },
  dark: {
    core: "#4b180c",
    mid: "#220905",
    outer: "#0e0302",
    edge: "#040101",
    rayColor: "rgba(200, 60, 20, 0.06)",
  },
};

interface DustParticle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  baseAlpha: number;
  layer: number;
}

export const StageBackground: React.FC<{
  frame: number;
  mood?: MoodPalette;
  lightX?: number;
  lightY?: number;
  lightningFlash?: number; // 0..1
  dustOpacity?: number;
}> = ({
  frame,
  mood = "warm",
  lightX = 50,
  lightY = 44,
  lightningFlash = 0,
  dustOpacity = 1,
}) => {
  const pal = PALETTES[mood];
  const flick = lampFlicker(frame, 1);

  const particles = useMemo<DustParticle[]>(() => {
    const rng = seededRandom(1082026);
    const list: DustParticle[] = [];
    for (let i = 0; i < 38; i++) {
      const layer = i % 3;
      list.push({
        x: rng() * 1920,
        y: rng() * 1080,
        r: layer === 0 ? 1.8 + rng() * 1.4 : layer === 1 ? 2.6 + rng() * 2.0 : 3.6 + rng() * 2.4,
        speedY: 0.25 + rng() * 0.55 + layer * 0.15,
        driftAmp: 12 + rng() * 34,
        driftFreq: 0.008 + rng() * 0.018,
        phase: rng() * Math.PI * 2,
        baseAlpha: 0.28 + rng() * 0.52,
        layer,
      });
    }
    return list;
  }, []);

  // Slight organic movement of oil lamp center
  const lampCx = lightX + Math.sin(frame * 0.031) * 1.4;
  const lampCy = lightY + Math.cos(frame * 0.023) * 1.0;

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", top: 0, left: 0 }}
    >
      <defs>
        <radialGradient
          id={`bgGrad-${mood}`}
          cx={`${lampCx}%`}
          cy={`${lampCy}%`}
          r={`${66 * flick}%`}
          fx={`${lampCx}%`}
          fy={`${lampCy}%`}
        >
          <stop offset="0%" stopColor={pal.core} />
          <stop offset="34%" stopColor={pal.mid} />
          <stop offset="72%" stopColor={pal.outer} />
          <stop offset="100%" stopColor={pal.edge} />
        </radialGradient>

        {/* Fast sparse woven cloth texture (10x fewer tiles) */}
        <pattern id="clothPattern" width={192} height={192} patternUnits="userSpaceOnUse">
          <line x1={0} y1={48} x2={192} y2={48} stroke="#ffdfb0" strokeWidth={0.8} opacity={0.035} />
          <line x1={0} y1={144} x2={192} y2={144} stroke="#1a0903" strokeWidth={1.0} opacity={0.045} />
          <line x1={96} y1={0} x2={96} y2={192} stroke="#1a0903" strokeWidth={0.8} opacity={0.035} />
        </pattern>

        <radialGradient id="vignette" cx="50%" cy="50%" r="68%">
          <stop offset="55%" stopColor="rgba(0,0,0,0)" />
          <stop offset="88%" stopColor="rgba(18,7,2,0.45)" />
          <stop offset="100%" stopColor="rgba(8,3,1,0.82)" />
        </radialGradient>
      </defs>

      {/* Main glowing leather/cloth backdrop */}
      <rect x={0} y={0} width={1920} height={1080} fill={`url(#bgGrad-${mood})`} />

      {/* Rotating warm light rays behind screen */}
      <g
        transform={`translate(${(lampCx / 100) * 1920}, ${(lampCy / 100) * 1080}) rotate(${frame * 0.06})`}
        opacity={0.75 * flick}
      >
        {Array.from({ length: 16 }).map((_, i) => (
          <polygon
            key={i}
            points="-36,0 36,0 130,-1100 -130,-1100"
            fill={pal.rayColor}
            transform={`rotate(${i * 22.5})`}
          />
        ))}
      </g>

      {/* Subtle oil-lamp horizontal fabric texture */}
      <rect x={0} y={0} width={1920} height={1080} fill="url(#clothPattern)" />

      {/* Subtle vertical shadow-screen seam ribs */}
      <g opacity={0.08}>
        <line x1={480} y1={0} x2={480} y2={1080} stroke="#2b1205" strokeWidth={2} />
        <line x1={960} y1={0} x2={960} y2={1080} stroke="#2b1205" strokeWidth={2} />
        <line x1={1440} y1={0} x2={1440} y2={1080} stroke="#2b1205" strokeWidth={2} />
      </g>

      {/* Floating golden dust particles */}
      <g opacity={dustOpacity}>
        {particles.map((p, idx) => {
          const y = ((p.y - frame * p.speedY) % 1160 + 1160) % 1160 - 40;
          const x =
            p.x +
            Math.sin(frame * p.driftFreq + p.phase) * p.driftAmp +
            (frame * 0.12 * (p.layer + 1)) % 1920;
          const wrappedX = ((x % 1920) + 1920) % 1920;
          const pulse = 0.55 + 0.45 * Math.sin(frame * 0.045 + p.phase * 2.1);
          const alpha = p.baseAlpha * pulse;
          return (
            <g key={idx}>
              <circle
                cx={wrappedX}
                cy={y}
                r={p.r * 2.1}
                fill="#ffd885"
                opacity={alpha * 0.22}
              />
              <circle
                cx={wrappedX}
                cy={y}
                r={p.r}
                fill="#fff1c4"
                opacity={alpha}
              />
            </g>
          );
        })}
      </g>

      {/* Lightning flash overlay for Vajra/storm scenes */}
      {lightningFlash > 0.01 && (
        <rect
          x={0}
          y={0}
          width={1920}
          height={1080}
          fill="#fff3d1"
          opacity={lightningFlash * 0.72}
        />
      )}

      {/* Soft theater edge vignette */}
      <rect x={0} y={0} width={1920} height={1080} fill="url(#vignette)" />
    </svg>
  );
};
