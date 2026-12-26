import React from "react";

const SIL = "#0d0603";
const RIM = "#d18934";
const CUT = "#ffb957";

/** Radiant Surya (Sun God) disk with rotating scalloped flame rays */
export const SuryaDisk: React.FC<{
  x: number;
  y: number;
  r?: number;
  frame: number;
  pulse?: number;
}> = ({ x, y, r = 185, frame, pulse = 1 }) => {
  const spin = frame * 0.25;
  const spinSlow = -frame * 0.14;
  return (
    <g transform={`translate(${x}, ${y}) scale(${pulse})`}>
      {/* Massive warm outer solar glow rings */}
      <circle cx={0} cy={0} r={r * 2.2} fill="rgba(255, 190, 70, 0.12)" />
      <circle cx={0} cy={0} r={r * 1.65} fill="rgba(255, 175, 55, 0.22)" />
      <circle cx={0} cy={0} r={r * 1.28} fill="rgba(255, 210, 95, 0.35)" />

      {/* Rotating flame rays */}
      <g transform={`rotate(${spin})`}>
        {Array.from({ length: 24 }).map((_, i) => (
          <path
            key={i}
            d={`M -14,${-r * 0.92} Q 0,${-r * 1.48} 14,${-r * 0.92} Z`}
            fill={i % 2 === 0 ? "#ffb338" : "#ff8c1a"}
            opacity={0.78}
            transform={`rotate(${i * 15})`}
          />
        ))}
      </g>

      {/* Bright fiery core disk */}
      <circle cx={0} cy={0} r={r} fill="#ffd96e" stroke="#ff9a26" strokeWidth={8} />
      <circle cx={0} cy={0} r={r * 0.78} fill="#fff2b5" opacity={0.85} />

      {/* Subtle shadow-puppet mandala filigree inside Sun */}
      <g transform={`rotate(${spinSlow})`} opacity={0.32}>
        {Array.from({ length: 12 }).map((_, i) => (
          <path
            key={i}
            d={`M 0,${-r * 0.35} C 18,${-r * 0.6} 18,${-r * 0.85} 0,${-r * 0.92} C -18,${-r * 0.85} -18,${-r * 0.6} 0,${-r * 0.35} Z`}
            fill="#c95b10"
            transform={`rotate(${i * 30})`}
          />
        ))}
      </g>
      {/* Inner serene solar face silhouette hint */}
      <circle cx={0} cy={0} r={r * 0.32} fill="none" stroke="#c95b10" strokeWidth={4} opacity={0.35} />
    </g>
  );
};

/** Indra on storm cloud raising the jagged Vajra lightning weapon */
export const IndraVajra: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  strikeProgress?: number; // 0..1
}> = ({ x, y, scale = 1, frame, strikeProgress = 0 }) => {
  const hover = Math.sin(frame * 0.09) * 8;
  const armRaise = -62 - strikeProgress * 35;

  return (
    <g transform={`translate(${x}, ${y + hover}) scale(${scale})`}>
      {/* Storm cloud beneath Indra & Airavata */}
      <path
        d="M -210,80 C -220,30 -150,20 -110,40 C -80,-10 30,-20 75,30 C 125,0 210,20 205,78 Z"
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.6}
      />

      {/* Stylized Airavata (celestial elephant silhouette) */}
      <g transform="translate(-30, 12)">
        <ellipse cx={0} cy={20} rx={88} ry={52} fill={SIL} stroke={RIM} strokeWidth={1.4} />
        {/* Elephant head & raised trunk */}
        <circle cx={-82} cy={-4} r={38} fill={SIL} />
        <path
          d="M -112,8 Q -156,14 -168,-44 Q -174,-78 -144,-82 Q -136,-62 -142,-42 Q -136,-8 -96,12 Z"
          fill={SIL}
          stroke={RIM}
          strokeWidth={1.3}
        />
        {/* Ornamental ear cutout */}
        <ellipse cx={-56} cy={-6} rx={22} ry={28} fill={SIL} stroke={CUT} strokeWidth={2} opacity={0.7} />
        {/* Tusks */}
        <path d="M -108,22 Q -146,42 -156,18" fill="none" stroke={CUT} strokeWidth={5} opacity={0.8} />
      </g>

      {/* Indra seated majestically */}
      <g transform="translate(8, -58)">
        <path d="M -42,40 C -48,-8 -28,-40 0,-42 C 28,-40 48,-8 42,40 Z" fill={SIL} stroke={RIM} strokeWidth={1.5} />
        {/* Crowned head */}
        <circle cx={0} cy={-68} r={26} fill={SIL} stroke={RIM} strokeWidth={1.4} />
        <path
          d="M -22,-80 L -26,-116 L -10,-102 L 0,-142 L 10,-102 L 26,-116 L 22,-80 Z"
          fill={SIL}
          stroke={RIM}
          strokeWidth={1.5}
        />
        <circle cx={0} cy={-108} r={4} fill={CUT} opacity={0.9} />
        <circle cx={-8} cy={-68} r={3.5} fill={CUT} opacity={0.9} />

        {/* Arm holding glowing Vajra */}
        <g transform={`translate(-32, -26) rotate(${armRaise})`}>
          <path d="M -12,0 L -10,88 Q 0,98 12,88 L 12,0 Z" fill={SIL} />
          {/* Iconic Vajra (double-headed lightning trident weapon) */}
          <g transform="translate(0, 96) rotate(40)">
            <circle cx={0} cy={0} r={14} fill={SIL} stroke={CUT} strokeWidth={2.5} />
            <path d="M -22,-65 C -14,-25 -8,-12 0,0 C 8,-12 14,-25 22,-65 L 8,-28 L 0,-78 L -8,-28 Z" fill="#fff0b3" stroke={RIM} strokeWidth={2} />
            <path d="M -22,65 C -14,25 -8,12 0,0 C 8,12 14,25 22,65 L 8,28 L 0,78 L -8,28 Z" fill="#fff0b3" stroke={RIM} strokeWidth={2} />
          </g>
        </g>
      </g>
    </g>
  );
};

/** Vayu (Wind God) — swirling ribbon-like deity carrying Bal Hanuman gently */
export const VayuDeity: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const wave = Math.sin(frame * 0.12) * 18;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Swirling wind ribbons */}
      <path
        d={`M -260,${-40 + wave} Q -120,${-120 - wave} 0,${-40} Q 120,${40 + wave} 260,${-30 - wave}`}
        fill="none"
        stroke="rgba(255, 224, 150, 0.35)"
        strokeWidth={14}
        strokeLinecap="round"
      />
      <path
        d={`M -220,${40 - wave} Q -80,${110 + wave} 40,${30} Q 160,${-40 - wave} 290,${45 + wave}`}
        fill="none"
        stroke="rgba(255, 200, 110, 0.25)"
        strokeWidth={10}
        strokeLinecap="round"
      />
      {/* Graceful floating deity silhouette */}
      <path
        d={`M -50,20 C -95,${-20 + wave * 0.5} -125,${-80} -70,${-125} C -15,${-155} 45,${-115} 55,${-55} C 65,10 120,40 165,${18 + wave * 0.4} L 125,${72} C 55,68 0,72 -50,20 Z`}
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.6}
        opacity={0.92}
      />
      {/* Crown & serene profile */}
      <circle cx={10} cy={-95} r={24} fill={SIL} stroke={RIM} strokeWidth={1.4} />
      <path d="M -8,-108 L 0,-148 L 12,-142 L 18,-108 Z" fill={SIL} stroke={RIM} strokeWidth={1.3} />
      <ellipse cx={22} cy={-94} rx={4} ry={2.5} fill={CUT} opacity={0.85} />
    </g>
  );
};

/** Mata Sita — serene seated silhouette offering golden blessing */
export const MataSita: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  blessingGlow?: number;
}> = ({ x, y, scale = 1, frame, blessingGlow = 0.7 }) => {
  const glowPulse = 0.85 + 0.15 * Math.sin(frame * 0.08);
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Gentle divine halo behind Mata Sita */}
      <circle
        cx={0}
        cy={-78}
        r={96 * glowPulse}
        fill="rgba(255, 224, 130, 0.24)"
        opacity={blessingGlow}
      />
      <circle
        cx={0}
        cy={-78}
        r={64 * glowPulse}
        fill="none"
        stroke={CUT}
        strokeWidth={2.5}
        strokeDasharray="6 6"
        opacity={0.55 * blessingGlow}
      />

      {/* Lotus / stone seat */}
      <path
        d="M -95,58 Q -70,38 -35,52 Q 0,32 35,52 Q 70,38 95,58 Q 55,78 0,78 Q -55,78 -95,58 Z"
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.6}
      />

      {/* Graceful draped sari silhouette */}
      <path
        d="M -78,56 C -72,10 -46,-32 -28,-58 C -10,-72 18,-70 30,-48 C 46,-16 68,20 76,56 Z"
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.5}
      />
      {/* Sari border cutout details */}
      <path d="M -52,22 Q 0,46 58,28" fill="none" stroke={CUT} strokeWidth={2.6} opacity={0.72} />
      <path d="M -24,-34 Q 8,-10 38,16" fill="none" stroke={CUT} strokeWidth={2.2} opacity={0.62} />

      {/* Head with graceful pallu drape & ornaments */}
      <circle cx={2} cy={-86} r={24} fill={SIL} stroke={RIM} strokeWidth={1.4} />
      <path
        d="M -22,-88 C -18,-118 22,-118 26,-88 C 32,-68 42,-46 38,-22 L 18,-36 C 14,-58 14,-74 2,-80 Z"
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.3}
      />
      {/* Serene side eye & bindi */}
      <circle cx={-12} cy={-86} r={2.5} fill={CUT} opacity={0.85} />
      <path d="M -16,-78 Q -12,-76 -6,-78" fill="none" stroke={CUT} strokeWidth={1.6} opacity={0.75} />

      {/* Blessing hand (abhaya mudra) with gentle golden light */}
      <g transform={`translate(-36, -34) rotate(${Math.sin(frame * 0.06) * 3})`}>
        <path d="M 0,0 Q -36,-10 -52,-30 Q -58,-44 -46,-46 Q -34,-46 -26,-24 Z" fill={SIL} stroke={RIM} strokeWidth={1.2} />
        <circle cx={-48} cy={-38} r={18 * glowPulse} fill="rgba(255, 224, 130, 0.35)" opacity={blessingGlow} />
      </g>
    </g>
  );
};

/** Powerful Bhima silhouette straining to lift Hanuman's unmovable tail */
export const BhimaWarrior: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  strain?: number; // 0 = proud standing, 1 = full straining pull
}> = ({ x, y, scale = 1, frame, strain = 0 }) => {
  const tremble = strain > 0.3 ? Math.sin(frame * 1.8) * 3 * strain : 0;
  const bend = strain * 22;

  return (
    <g transform={`translate(${x + tremble}, ${y}) scale(${scale})`}>
      {/* Wide powerful legs planted firmly */}
      <g transform="translate(-32, 46) rotate(18)">
        <path d="M -22,0 L -18,125 Q 0,136 22,125 L 20,0 Z" fill={SIL} stroke={RIM} strokeWidth={1.3} />
        <ellipse cx={10} cy={128} rx={24} ry={10} fill={SIL} />
      </g>
      <g transform="translate(32, 46) rotate(-18)">
        <path d="M -20,0 L -22,125 Q 0,136 18,125 L 22,0 Z" fill={SIL} stroke={RIM} strokeWidth={1.3} />
        <ellipse cx={14} cy={128} rx={24} ry={10} fill={SIL} />
      </g>

      {/* Dhoti skirt */}
      <path d="M -52,20 L 52,20 L 66,86 Q 0,104 -66,86 Z" fill={SIL} stroke={RIM} strokeWidth={1.5} />
      <path d="M -48,42 Q 0,58 48,42" fill="none" stroke={CUT} strokeWidth={3} opacity={0.7} />

      {/* Upper body bends when straining */}
      <g transform={`translate(0, 22) rotate(${bend})`}>
        {/* Massive barrel-chested torso */}
        <path
          d="M -68,-92 C -78,-42 -60,0 -48,6 L 48,6 C 60,0 78,-42 68,-92 C 36,-116 -36,-116 -68,-92 Z"
          fill={SIL}
          stroke={RIM}
          strokeWidth={1.6}
        />
        <path d="M -38,-86 Q 0,-42 38,-86" fill="none" stroke={CUT} strokeWidth={3.2} opacity={0.75} />

        {/* Head with royal crown & proud mustache silhouette */}
        <g transform="translate(8, -132)">
          <circle cx={0} cy={0} r={32} fill={SIL} stroke={RIM} strokeWidth={1.4} />
          {/* Mustache curl */}
          <path d="M 16,6 Q 42,10 46,-2" fill="none" stroke={SIL} strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={16} cy={-6} rx={5.5} ry={3.2} fill={CUT} opacity={0.88} />
          <path
            d="M -26,-16 L -28,-54 L -12,-40 L 0,-78 L 12,-40 L 28,-54 L 26,-16 Z"
            fill={SIL}
            stroke={RIM}
            strokeWidth={1.5}
          />
          <circle cx={0} cy={-44} r={4.5} fill={CUT} opacity={0.85} />
        </g>

        {/* Muscular straining arms reaching down toward tail */}
        <g transform={`translate(48, -76) rotate(${strain > 0.2 ? 32 : -18})`}>
          <path d="M -16,0 L -14,96 Q 0,108 16,96 L 16,0 Z" fill={SIL} stroke={RIM} strokeWidth={1.2} />
          <circle cx={2} cy={104} r={15} fill={SIL} />
        </g>
        <g transform={`translate(-38, -76) rotate(${strain > 0.2 ? 48 : 22})`}>
          <path d="M -16,0 L -14,92 Q 0,104 16,92 L 16,0 Z" fill={SIL} stroke={RIM} strokeWidth={1.2} />
          <circle cx={2} cy={100} r={15} fill={SIL} />
        </g>
      </g>
    </g>
  );
};

/** Lord Rama silhouette with iconic Kodanda bow (for divine blessing/message moments) */
export const RamaSilhouette: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const glow = 0.85 + 0.15 * Math.sin(frame * 0.06);
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <circle cx={0} cy={-98} r={92 * glow} fill="rgba(255, 224, 130, 0.25)" />
      {/* Iconic great curved bow */}
      <path
        d="M 48,-210 C 122,-110 122,40 48,150"
        fill="none"
        stroke={SIL}
        strokeWidth={12}
        strokeLinecap="round"
      />
      <line x1={48} y1={-210} x2={48} y2={150} stroke={CUT} strokeWidth={2.2} opacity={0.75} />

      {/* Standing regal silhouette */}
      <path d="M -32,160 L -22,30 L 24,30 L 32,160 Z" fill={SIL} stroke={RIM} strokeWidth={1.4} />
      <path d="M -46,-68 L 46,-68 L 36,36 L -36,36 Z" fill={SIL} stroke={RIM} strokeWidth={1.5} />
      <circle cx={0} cy={-106} r={28} fill={SIL} stroke={RIM} strokeWidth={1.4} />
      <path
        d="M -22,-120 L -16,-162 L 0,-188 L 16,-162 L 22,-120 Z"
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.4}
      />
      <circle cx={0} cy={-146} r={4} fill={CUT} opacity={0.9} />
    </g>
  );
};
