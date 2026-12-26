import React, { useMemo } from "react";
import { seededRandom } from "../../utils/math";

const SIL = "#0d0603";
const SIL_MID = "#231007";
const SIL_FAR = "#3f1c0b";
const RIM = "#c87d2c";
const CUT = "#ffbb5c";

/** Three-plane parallax mountain range */
export const Mountains: React.FC<{ frame: number; panSpeed?: number; yBase?: number }> = ({
  frame,
  panSpeed = 0.6,
  yBase = 920,
}) => {
  const s1 = -(frame * panSpeed * 0.25) % 960;
  const s2 = -(frame * panSpeed * 0.55) % 960;
  const s3 = -(frame * panSpeed * 1.0) % 960;

  return (
    <g>
      {/* Far hazy ridge */}
      <g transform={`translate(${s1}, 0)`} opacity={0.48}>
        <path
          d={`M -960,${yBase} L -720,${yBase - 290} L -520,${yBase - 180} L -280,${yBase - 360} L -60,${yBase - 210} L 200,${yBase - 330} L 450,${yBase - 170} L 700,${yBase - 350} L 960,${yBase - 200} L 1220,${yBase - 330} L 1470,${yBase - 170} L 1720,${yBase - 350} L 1980,${yBase - 200} L 2220,${yBase - 310} L 2880,${yBase} L 2880,1080 L -960,1080 Z`}
          fill={SIL_FAR}
        />
      </g>
      {/* Mid ridge */}
      <g transform={`translate(${s2}, 0)`} opacity={0.72}>
        <path
          d={`M -960,${yBase + 30} L -680,${yBase - 210} L -420,${yBase - 110} L -160,${yBase - 260} L 120,${yBase - 130} L 380,${yBase - 240} L 640,${yBase - 110} L 900,${yBase - 270} L 1160,${yBase - 130} L 1420,${yBase - 240} L 1680,${yBase - 110} L 1940,${yBase - 270} L 2200,${yBase - 130} L 2880,${yBase + 30} L 2880,1080 L -960,1080 Z`}
          fill={SIL_MID}
        />
      </g>
      {/* Near craggy ridge */}
      <g transform={`translate(${s3}, 0)`}>
        <path
          d={`M -960,${yBase + 60} L -740,${yBase - 100} L -520,${yBase - 30} L -260,${yBase - 130} L 0,${yBase - 40} L 260,${yBase - 120} L 520,${yBase - 28} L 780,${yBase - 135} L 1040,${yBase - 40} L 1300,${yBase - 120} L 1560,${yBase - 28} L 1820,${yBase - 135} L 2080,${yBase - 40} L 2880,${yBase + 60} L 2880,1080 L -960,1080 Z`}
          fill={SIL}
        />
      </g>
    </g>
  );
};

/** Multi-layer rolling ocean waves */
export const OceanWaves: React.FC<{ frame: number; speed?: number; yBase?: number }> = ({
  frame,
  speed = 1,
  yBase = 780,
}) => {
  const wavePath = (offsetY: number, amp: number, freq: number, shift: number) => {
    let d = `M -60,${offsetY}`;
    for (let x = -60; x <= 1980; x += 40) {
      const y = offsetY + Math.sin(x * freq + shift) * amp + Math.cos(x * freq * 0.55 - shift * 0.7) * (amp * 0.4);
      d += ` L ${x},${y.toFixed(1)}`;
    }
    d += ` L 1980,1080 L -60,1080 Z`;
    return d;
  };

  return (
    <g>
      {/* Golden shimmering reflection line on horizon */}
      <rect x={420} y={yBase - 4} width={1080} height={8} fill="#ffd578" opacity={0.25} rx={4} />
      <path d={wavePath(yBase, 14, 0.008, frame * 0.06 * speed)} fill="#3b190b" opacity={0.78} />
      <path d={wavePath(yBase + 54, 20, 0.01, -frame * 0.085 * speed + 1.2)} fill="#220d05" opacity={0.88} />
      <path d={wavePath(yBase + 115, 26, 0.012, frame * 0.11 * speed + 2.4)} fill={SIL} />
      {/* Subtle golden crest highlight */}
      <path
        d={wavePath(yBase + 115, 26, 0.012, frame * 0.11 * speed + 2.4).replace(" L 1980,1080 L -60,1080 Z", "")}
        fill="none"
        stroke={RIM}
        strokeWidth={2}
        opacity={0.42}
      />
    </g>
  );
};

/** Drifting stylized shadow-puppet clouds */
export const Clouds: React.FC<{ frame: number; speed?: number; dark?: boolean; yOffset?: number }> = ({
  frame,
  speed = 1,
  dark = false,
  yOffset = 0,
}) => {
  const fill = dark ? "#120603" : "#4a210d";
  const op = dark ? 0.88 : 0.45;
  const shift = (x: number, spd: number) => ((x - frame * spd * speed) % 2400 + 2400) % 2400 - 240;

  return (
    <g opacity={op}>
      {[
        { x: 200, y: 200 + yOffset, s: 1.2, spd: 0.7 },
        { x: 900, y: 150 + yOffset, s: 1.5, spd: 0.45 },
        { x: 1550, y: 250 + yOffset, s: 1.1, spd: 0.85 },
        { x: 520, y: 310 + yOffset, s: 0.9, spd: 0.6 },
      ].map((c, i) => (
        <g key={i} transform={`translate(${shift(c.x, c.spd)}, ${c.y}) scale(${c.s})`}>
          <path
            d="M -140,30 C -140,-10 -80,-25 -50,-10 C -25,-55 55,-58 80,-14 C 125,-22 165,0 160,30 Z"
            fill={fill}
            stroke={dark ? RIM : "none"}
            strokeWidth={dark ? 1.2 : 0}
          />
        </g>
      ))}
    </g>
  );
};

/** Dramatic jagged lightning bolt */
export const LightningBolt: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  intensity: number;
}> = ({ x1, y1, x2, y2, intensity }) => {
  if (intensity <= 0.02) return null;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const d = `M ${x1},${y1} L ${mx - 45},${y1 + (my - y1) * 0.55} L ${mx + 22},${my} L ${mx - 30},${my + (y2 - my) * 0.5} L ${x2},${y2}`;
  return (
    <g opacity={intensity}>
      <path d={d} fill="none" stroke="rgba(255, 220, 130, 0.55)" strokeWidth={24} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#fff7d6" strokeWidth={8} strokeLinejoin="round" />
    </g>
  );
};

/** Distant Lanka golden fortress spires silhouette */
export const LankaFort: React.FC<{ x: number; y: number; scale?: number; frame: number }> = ({
  x,
  y,
  scale = 1,
  frame,
}) => {
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.08);
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Glowing warm silhouette behind Lanka towers */}
      <ellipse cx={0} cy={-60} rx={240} ry={120} fill="rgba(255, 165, 50, 0.2)" opacity={pulse} />
      {/* Fort base rampart */}
      <path d="M -230,20 L -210,-55 L -160,-55 L -150,-115 L -120,-150 L -90,-115 L -80,-65 L -35,-65 L -28,-190 L 0,-250 L 28,-190 L 35,-65 L 80,-65 L 95,-135 L 125,-170 L 155,-135 L 165,-55 L 210,-55 L 230,20 Z" fill={SIL} stroke={RIM} strokeWidth={1.6} />
      {/* Tiny glowing lit palace windows */}
      {[-120, -12, 12, 125].map((wx, i) => (
        <rect key={i} x={wx - 4} y={i === 0 || i === 3 ? -95 : -130} width={8} height={18} rx={4} fill={CUT} opacity={0.75 * pulse} />
      ))}
    </g>
  );
};

/** Ashok Vatika hanging canopy, swaying branches, drifting blossoms, and flying bird silhouettes */
export const AshokCanopy: React.FC<{ frame: number }> = ({ frame }) => {
  const sway = Math.sin(frame * 0.04) * 5;
  const blossoms = useMemo(() => {
    const rng = seededRandom(5512);
    return Array.from({ length: 24 }).map(() => ({
      x: rng() * 1920,
      y: rng() * 880,
      r: 3 + rng() * 4,
      spd: 0.7 + rng() * 1.1,
      ph: rng() * Math.PI * 2,
    }));
  }, []);

  return (
    <g>
      {/* Massive gnarled tree trunk on right */}
      <path
        d="M 1520,1040 C 1510,820 1480,620 1460,420 C 1430,280 1320,180 1160,120 L 1230,80 C 1380,150 1510,230 1590,320 C 1650,220 1740,140 1890,90 L 1900,1040 Z"
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.5}
      />
      {/* Overhanging swaying foliage silhouette */}
      <g transform={`rotate(${sway * 0.15}, 1480, 120)`}>
        <path
          d="M 760,90 Q 860,160 980,115 Q 1080,190 1220,145 Q 1340,210 1480,160 Q 1640,220 1780,155 Q 1860,190 1920,140 L 1920,0 L 760,0 Z"
          fill={SIL}
        />
        {/* Delicate hanging Ashok leaf clusters */}
        {[900, 1080, 1260, 1440, 1620].map((lx, i) => (
          <g key={i} transform={`translate(${lx}, 130) rotate(${Math.sin(frame * 0.06 + i) * 4})`}>
            <line x1={0} y1={0} x2={0} y2={90} stroke={SIL} strokeWidth={4} />
            <ellipse cx={-14} cy={40} rx={18} ry={7} fill={SIL} transform="rotate(-25 -14 40)" />
            <ellipse cx={14} cy={55} rx={18} ry={7} fill={SIL} transform="rotate(25 14 55)" />
            <ellipse cx={0} cy={92} rx={14} ry={8} fill={SIL} />
          </g>
        ))}
      </g>

      {/* Drifting golden-amber blossoms */}
      {blossoms.map((b, i) => {
        const y = ((b.y + frame * b.spd) % 960);
        const x = b.x + Math.sin(frame * 0.03 + b.ph) * 48;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={b.r * 1.4}
            ry={b.r * 0.7}
            fill="#ffd07b"
            opacity={0.58}
            transform={`rotate(${frame * 1.2 + i * 25} ${x} ${y})`}
          />
        );
      })}
    </g>
  );
};

/** Flying bird silhouettes across the warm sky */
export const FlyingBirds: React.FC<{ frame: number; count?: number; yBase?: number }> = ({
  frame,
  count = 6,
  yBase = 300,
}) => {
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const x = ((frame * (1.8 + (i % 3) * 0.45) + i * 260) % 2100) - 100;
        const y = yBase + Math.sin(frame * 0.05 + i * 1.4) * 35 + (i % 3) * 42;
        const flap = Math.sin(frame * 0.28 + i * 2.1) * 14;
        return (
          <path
            key={i}
            d={`M ${x - 22},${y + flap} Q ${x - 8},${y - 10} ${x},${y} Q ${x + 8},${y - 10} ${x + 22},${y + flap}`}
            fill="none"
            stroke={SIL}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/** Sacred Temple Arch & Hanging Bell (Chapter 6: Proof & Message / Ending) */
export const TempleBellArch: React.FC<{ frame: number; bellRing?: number }> = ({
  frame,
  bellRing = 0.5,
}) => {
  const swing = Math.sin(frame * 0.14) * (10 * bellRing + 2);
  return (
    <g>
      {/* Ornate temple gopuram/archway silhouette framing the scene */}
      <path
        d="M 280,1030 L 280,460 Q 280,220 960,180 Q 1640,220 1640,460 L 1640,1030 L 1540,1030 L 1540,470 Q 1540,310 960,260 Q 380,310 380,470 L 380,1030 Z"
        fill={SIL}
        stroke={RIM}
        strokeWidth={2}
        opacity={0.85}
      />
      {/* Hanging sacred bronze-shadow temple bell at top center */}
      <g transform={`translate(960, 195) rotate(${swing})`}>
        <line x1={0} y1={0} x2={0} y2={78} stroke={CUT} strokeWidth={5} />
        <path
          d="M -18,78 C -26,110 -44,132 -54,158 L 54,158 C 44,132 26,110 18,78 Z"
          fill={SIL}
          stroke={CUT}
          strokeWidth={2.5}
        />
        <ellipse cx={0} cy={158} rx={54} ry={10} fill={SIL} stroke={CUT} strokeWidth={2} />
        <circle cx={0} cy={168} r={10} fill={CUT} opacity={0.85} />
        {/* Resonating sound rings when bell rings */}
        {bellRing > 0.1 && (
          <>
            <circle
              cx={0}
              cy={138}
              r={80 + (frame % 45) * 3.5}
              fill="none"
              stroke={CUT}
              strokeWidth={2}
              opacity={Math.max(0, 0.5 - ((frame % 45) / 45) * 0.5) * bellRing}
            />
          </>
        )}
      </g>
    </g>
  );
};

/** Spinning Sacred Chakra / Mandala Halo for mystical & immortality shots */
export const SacredMandala: React.FC<{
  x: number;
  y: number;
  r: number;
  frame: number;
  opacity?: number;
}> = ({ x, y, r, frame, opacity = 0.35 }) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${frame * 0.18})`} opacity={opacity}>
      <circle cx={0} cy={0} r={r} fill="none" stroke={CUT} strokeWidth={3} strokeDasharray="16 10" />
      <circle cx={0} cy={0} r={r * 0.76} fill="none" stroke={RIM} strokeWidth={2} />
      {Array.from({ length: 16 }).map((_, i) => (
        <path
          key={i}
          d={`M 0,${-r * 0.35} C 16,${-r * 0.55} 16,${-r * 0.75} 0,${-r * 0.96} C -16,${-r * 0.75} -16,${-r * 0.55} 0,${-r * 0.35} Z`}
          fill="none"
          stroke={CUT}
          strokeWidth={1.6}
          transform={`rotate(${i * 22.5})`}
        />
      ))}
    </g>
  );
};
