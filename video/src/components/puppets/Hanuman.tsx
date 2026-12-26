import React from "react";

interface PuppetProps {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  frame: number;
  opacity?: number;
}

/**
 * Consistent shadow-puppet silhouette color palette:
 * Deep warm charcoal-black with delicate golden-amber pierced cutouts
 * inspired by traditional Indian leather shadow puppetry (original art).
 */
const SIL = "#0d0603";
const RIM = "#d18934";
const CUT = "#ffb957";

/** Bal Hanuman (child) — flying/reaching joyfully toward the glowing Sun */
export const BalHanuman: React.FC<
  PuppetProps & { pose?: "reach" | "fly" | "fall" | "sit" }
> = ({ x = 0, y = 0, scale = 1, flipX = false, frame, pose = "fly", opacity = 1 }) => {
  const sx = flipX ? -scale : scale;
  const tailWave = Math.sin(frame * 0.16) * 14;
  const armWave = Math.sin(frame * 0.12) * 8;
  const legKick = Math.sin(frame * 0.18) * 10;
  const tilt =
    pose === "fly" ? -28 : pose === "reach" ? -18 : pose === "fall" ? 38 : 0;

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${sx}, ${scale}) rotate(${tilt})`}
      opacity={opacity}
    >
      {/* Dynamic curling tail */}
      <path
        d={`M -34,28 C -85,${22 + tailWave} -125,${-22 - tailWave * 0.6} -106,${-68 + tailWave * 0.4} C -90,${-95 + tailWave * 0.3} -58,${-76} -70,${-56}`}
        fill="none"
        stroke={SIL}
        strokeWidth={14}
        strokeLinecap="round"
      />
      <path
        d={`M -34,28 C -85,${22 + tailWave} -125,${-22 - tailWave * 0.6} -106,${-68 + tailWave * 0.4}`}
        fill="none"
        stroke={RIM}
        strokeWidth={1.6}
        opacity={0.45}
      />

      {/* Fluttering dhoti sash */}
      <path
        d={`M -28,22 Q -70,${52 + legKick * 0.5} -86,${82 - legKick * 0.4} Q -54,${74} -26,48 Z`}
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.4}
      />

      {/* Back leg */}
      <g transform={`translate(-10, 40) rotate(${pose === "sit" ? -42 : 25 - legKick})`}>
        <path
          d="M -10,0 Q -20,34 -8,68 Q 8,74 16,66 L 14,0 Z"
          fill={SIL}
        />
        <ellipse cx={6} cy={70} rx={15} ry={8} fill={SIL} />
      </g>

      {/* Front leg */}
      <g transform={`translate(10, 38) rotate(${pose === "sit" ? 38 : -18 + legKick})`}>
        <path
          d="M -12,0 Q -14,36 -2,68 Q 14,74 20,64 L 14,0 Z"
          fill={SIL}
        />
        <ellipse cx={10} cy={68} rx={15} ry={8} fill={SIL} />
        {/* Anklet cutout */}
        <line x1={-6} y1={56} x2={14} y2={56} stroke={CUT} strokeWidth={2.5} opacity={0.75} />
      </g>

      {/* Torso (cute chubby child proportion) */}
      <path
        d="M -32,-26 C -38,6 -36,36 -18,46 L 20,46 C 36,36 38,6 30,-26 Z"
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.5}
      />
      {/* Waistband & sacred necklace pierced cutouts */}
      <path d="M -28,24 Q 0,34 28,24" fill="none" stroke={CUT} strokeWidth={3} opacity={0.7} />
      <path d="M -18,-18 Q 0,4 18,-18" fill="none" stroke={CUT} strokeWidth={2.6} opacity={0.65} />
      <circle cx={0} cy={-2} r={4} fill={CUT} opacity={0.8} />

      {/* Back arm reaching up/forward */}
      <g transform={`translate(16, -20) rotate(${pose === "reach" ? -115 + armWave : pose === "fall" ? -40 : -72 + armWave})`}>
        <path d="M -10,0 L -8,56 Q 0,68 10,56 L 10,0 Z" fill={SIL} />
        <circle cx={1} cy={60} r={11} fill={SIL} />
        <line x1={-8} y1={42} x2={10} y2={42} stroke={CUT} strokeWidth={2.4} opacity={0.7} />
      </g>

      {/* Head with cute profile, muzzle, and small mukut crown */}
      <g transform={`translate(2, -56) rotate(${Math.sin(frame * 0.08) * 3})`}>
        {/* Ear & earring cutout */}
        <circle cx={-30} cy={4} r={10} fill={SIL} />
        <circle cx={-26} cy={14} r={6} fill="none" stroke={CUT} strokeWidth={2.5} opacity={0.8} />
        {/* Head skull */}
        <circle cx={0} cy={0} r={30} fill={SIL} stroke={RIM} strokeWidth={1.4} />
        {/* Expressive vanara snout profile */}
        <path d="M 18,-12 Q 38,-6 36,12 Q 26,24 6,22 Z" fill={SIL} />
        {/* Child crown / topknot */}
        <path
          d="M -22,-20 L -16,-44 L -4,-30 L 4,-50 L 14,-28 L 22,-40 L 20,-18 Z"
          fill={SIL}
          stroke={RIM}
          strokeWidth={1.3}
        />
        <circle cx={4} cy={-30} r={3} fill={CUT} opacity={0.85} />
        {/* Pierced eye glowing softly (drawn on top so always crisp) */}
        <ellipse cx={12} cy={-7} rx={5.6} ry={3.6} fill={CUT} opacity={0.95} />
        <circle cx={14} cy={-7} r={1.8} fill={SIL} />
      </g>

      {/* Front arm reaching out */}
      <g transform={`translate(-18, -12) rotate(${pose === "reach" ? -105 - armWave : pose === "fall" ? 30 : -118 - armWave})`}>
        <path d="M -10,0 L -8,58 Q 0,70 10,58 L 10,0 Z" fill={SIL} />
        <circle cx={1} cy={62} r={11.5} fill={SIL} />
        <line x1={-8} y1={44} x2={10} y2={44} stroke={CUT} strokeWidth={2.4} opacity={0.7} />
      </g>
    </g>
  );
};

/** Heroic Adult Hanuman — standing, leaping, flying over ocean, or bowing */
export const HeroHanuman: React.FC<
  PuppetProps & {
    pose?: "stand" | "fly" | "leap" | "bow" | "giant";
    withGada?: boolean;
  }
> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  frame,
  pose = "stand",
  withGada = true,
  opacity = 1,
}) => {
  const sx = flipX ? -scale : scale;
  const tailSway = Math.sin(frame * 0.13) * 18;
  const breathe = Math.sin(frame * 0.08) * 3;
  const capeWave = Math.sin(frame * 0.15 + 0.7) * 14;
  const rotation = pose === "fly" ? 64 : pose === "leap" ? 28 : pose === "bow" ? 12 : 0;

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${sx}, ${scale}) rotate(${rotation})`}
      opacity={opacity}
    >
      {/* Sweeping long tail behind */}
      <path
        d={`M -34,36 C -115,${26 + tailSway} -168,${-35 - tailSway * 0.6} -150,${-118 + tailSway * 0.5} C -132,${-175 + tailSway * 0.3} -82,${-162} -96,${-126}`}
        fill="none"
        stroke={SIL}
        strokeWidth={16}
        strokeLinecap="round"
      />
      <path
        d={`M -34,36 C -115,${26 + tailSway} -168,${-35 - tailSway * 0.6} -150,${-118 + tailSway * 0.5}`}
        fill="none"
        stroke={RIM}
        strokeWidth={1.8}
        opacity={0.48}
      />

      {/* Flowing fluttering waist sash / angavastra */}
      <path
        d={`M -32,12 Q -95,${52 + capeWave * 0.7} -138,${120 - capeWave * 0.4} Q -105,${126} -76,${88} Q -54,${132 + capeWave * 0.3} -30,${145} L -18,38 Z`}
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.4}
      />
      {/* Cutout trim dots on sash */}
      <circle cx={-82} cy={72 + capeWave * 0.3} r={3} fill={CUT} opacity={0.65} />
      <circle cx={-98} cy={88 + capeWave * 0.25} r={3} fill={CUT} opacity={0.65} />

      {/* Back Leg */}
      <g
        transform={`translate(-18, 48) rotate(${
          pose === "fly" ? 26 : pose === "leap" ? 42 : pose === "bow" ? 18 : 10
        })`}
      >
        <path
          d="M -18,0 Q -26,48 -14,96 L 10,96 Q 22,52 16,0 Z"
          fill={SIL}
          stroke={RIM}
          strokeWidth={1.2}
        />
        <path d="M -16,94 L -12,158 Q 4,166 18,158 L 12,94 Z" fill={SIL} />
        <ellipse cx={14} cy={160} rx={22} ry={9} fill={SIL} />
        <line x1={-12} y1={144} x2={16} y2={144} stroke={CUT} strokeWidth={3} opacity={0.75} />
      </g>

      {/* Front Leg */}
      <g
        transform={`translate(22, 46) rotate(${
          pose === "fly" ? 14 : pose === "leap" ? -28 : pose === "bow" ? -18 : -10
        })`}
      >
        <path
          d="M -18,0 Q -12,48 -6,96 L 18,96 Q 28,48 20,0 Z"
          fill={SIL}
          stroke={RIM}
          strokeWidth={1.2}
        />
        <path d="M -10,94 L -12,158 Q 6,166 20,158 L 18,94 Z" fill={SIL} />
        <ellipse cx={16} cy={160} rx={22} ry={9} fill={SIL} />
        <line x1={-10} y1={144} x2={18} y2={144} stroke={CUT} strokeWidth={3} opacity={0.75} />
      </g>

      {/* Ornate Dhoti Skirt Silhouette */}
      <path
        d="M -42,18 L 44,18 L 52,78 Q 0,94 -48,78 Z"
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.5}
      />
      <path d="M -38,34 Q 2,48 40,34" fill="none" stroke={CUT} strokeWidth={3} opacity={0.72} />
      <path d="M -42,68 Q 2,82 46,68" fill="none" stroke={CUT} strokeWidth={2.5} opacity={0.62} />

      {/* Broad muscular heroic torso */}
      <path
        d={`M -58,${-68 + breathe} C -66,-22 -48,18 -38,26 L 38,26 C 50,18 68,-22 58,${-68 + breathe} C 32,-88 -32,-88 -58,${-68 + breathe} Z`}
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.6}
      />
      {/* Traditional shadow-puppet pierced chest ornaments & sacred thread */}
      <path
        d={`M -30,${-64 + breathe} Q 0,-26 30,${-64 + breathe}`}
        fill="none"
        stroke={CUT}
        strokeWidth={3.2}
        opacity={0.78}
      />
      <line
        x1={-28}
        y1={-56 + breathe}
        x2={30}
        y2={18}
        stroke={CUT}
        strokeWidth={2.6}
        opacity={0.68}
      />
      <circle cx={0} cy={-44 + breathe} r={6} fill={CUT} opacity={0.8} />

      {/* Back Arm (raised forward in flight/leap) */}
      <g
        transform={`translate(46, ${-56 + breathe}) rotate(${
          pose === "fly"
            ? -162
            : pose === "leap"
              ? -142
              : pose === "bow"
                ? -48
                : -18 + Math.sin(frame * 0.08) * 4
        })`}
      >
        <path d="M -14,0 L -16,66 Q 0,80 14,66 L 16,0 Z" fill={SIL} stroke={RIM} strokeWidth={1.2} />
        <path d="M -12,62 L -10,122 Q 2,134 14,122 L 12,62 Z" fill={SIL} />
        <circle cx={2} cy={126} r={14} fill={SIL} />
        <line x1={-12} y1={106} x2={14} y2={106} stroke={CUT} strokeWidth={2.8} opacity={0.75} />
      </g>

      {/* Head with majestic Mukut (crown) and strong vanara profile */}
      <g transform={`translate(4, ${-108 + breathe})`}>
        {/* Flowing hair ridge behind neck */}
        <path d="M -32,-10 Q -48,18 -38,44 L -18,22 Z" fill={SIL} />
        {/* Large ornate ear kundala earring */}
        <circle cx={-30} cy={8} r={10} fill="none" stroke={CUT} strokeWidth={3.2} opacity={0.82} />
        {/* Head */}
        <circle cx={0} cy={0} r={34} fill={SIL} stroke={RIM} strokeWidth={1.4} />
        {/* Strong snout profile */}
        <path d="M 18,-16 Q 48,-8 44,16 Q 28,32 2,26 Z" fill={SIL} stroke={RIM} strokeWidth={1.2} />
        {/* Ornate tall shadow-puppet Mukut crown */}
        <path
          d="M -28,-16 L -30,-48 L -14,-36 L -8,-74 L 0,-96 L 8,-74 L 14,-36 L 28,-46 L 26,-16 Z"
          fill={SIL}
          stroke={RIM}
          strokeWidth={1.6}
        />
        {/* Filigree cutouts inside crown */}
        <circle cx={0} cy={-60} r={4} fill={CUT} opacity={0.88} />
        <circle cx={0} cy={-40} r={5} fill={CUT} opacity={0.85} />
        <line x1={-22} y1={-24} x2={22} y2={-24} stroke={CUT} strokeWidth={3} opacity={0.82} />
        {/* Glowing eye cutout on top */}
        <ellipse cx={14} cy={-8} rx={6} ry={3.4} fill={CUT} opacity={0.95} />
        <circle cx={16} cy={-8} r={1.8} fill={SIL} />
      </g>

      {/* Front Arm + Iconic Gada (Mace) */}
      <g
        transform={`translate(-46, ${-56 + breathe}) rotate(${
          pose === "fly"
            ? -18
            : pose === "leap"
              ? 34
              : pose === "bow"
                ? -44
                : 18 + Math.sin(frame * 0.08 + 1) * 4
        })`}
      >
        <path d="M -16,0 L -14,68 Q 0,82 16,68 L 14,0 Z" fill={SIL} stroke={RIM} strokeWidth={1.2} />
        <path d="M -13,64 L -12,126 Q 0,138 14,126 L 12,64 Z" fill={SIL} />
        <circle cx={1} cy={130} r={14.5} fill={SIL} />
        <line x1={-12} y1={108} x2={14} y2={108} stroke={CUT} strokeWidth={2.8} opacity={0.75} />

        {/* Iconic Gada (mace) */}
        {withGada && pose !== "bow" && (
          <g transform={`translate(2, 128) rotate(${pose === "fly" ? -28 : -130})`}>
            {/* Shaft */}
            <rect x={-7} y={-14} width={14} height={150} rx={5} fill={SIL} stroke={RIM} strokeWidth={1.2} />
            <line x1={-7} y1={40} x2={7} y2={40} stroke={CUT} strokeWidth={2.5} opacity={0.7} />
            <line x1={-7} y1={90} x2={7} y2={90} stroke={CUT} strokeWidth={2.5} opacity={0.7} />
            {/* Heavy fluted lotus head */}
            <ellipse cx={0} cy={168} rx={36} ry={40} fill={SIL} stroke={RIM} strokeWidth={1.8} />
            <path d="M -26,168 L 26,168" stroke={CUT} strokeWidth={3} opacity={0.75} />
            <path d="M -18,148 Q 0,168 -18,188" fill="none" stroke={CUT} strokeWidth={2.2} opacity={0.65} />
            <path d="M 18,148 Q 0,168 18,188" fill="none" stroke={CUT} strokeWidth={2.2} opacity={0.65} />
            <circle cx={0} cy={214} r={8} fill={SIL} stroke={RIM} strokeWidth={1.4} />
          </g>
        )}
      </g>
    </g>
  );
};

/** Resting Elder Hanuman with immensely long tail stretching across mountain path (Bhima chapter) */
export const RestingHanuman: React.FC<
  PuppetProps & { tailExtend?: number }
> = ({ x = 0, y = 0, scale = 1, frame, tailExtend = 1, opacity = 1 }) => {
  const breathe = Math.sin(frame * 0.06) * 2.5;
  const tailRipple = Math.sin(frame * 0.09) * 6;
  const tailLen = 580 * tailExtend;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
      {/* Long immense tail stretching across the path toward Bhima */}
      <path
        d={`M -110,48 C ${-110 - tailLen * 0.25},${44 + tailRipple} ${-110 - tailLen * 0.55},${62 - tailRipple} ${-110 - tailLen * 0.78},${46 + tailRipple} C ${-110 - tailLen * 0.92},${38} ${-110 - tailLen},${52} ${-110 - tailLen - 35},${36}`}
        fill="none"
        stroke={SIL}
        strokeWidth={22}
        strokeLinecap="round"
      />
      <path
        d={`M -110,48 C ${-110 - tailLen * 0.25},${44 + tailRipple} ${-110 - tailLen * 0.55},${62 - tailRipple} ${-110 - tailLen * 0.78},${46 + tailRipple}`}
        fill="none"
        stroke={RIM}
        strokeWidth={2.2}
        opacity={0.45}
      />

      {/* Reclining heroic silhouette */}
      <path
        d={`M -120,62 C -110,-6 -40,-24 40,-18 C 110,-12 155,14 170,62 Z`}
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.6}
      />
      {/* Back torso raised peacefully resting on elbow */}
      <path
        d={`M 45,10 C 60,${-56 + breathe} 105,${-78 + breathe} 135,${-42 + breathe} C 155,-18 158,28 150,58 L 52,58 Z`}
        fill={SIL}
        stroke={RIM}
        strokeWidth={1.6}
      />
      {/* Head resting serenely with subtle wise smile & crown */}
      <g transform={`translate(115, ${-86 + breathe}) rotate(-18)`}>
        <circle cx={0} cy={0} r={34} fill={SIL} stroke={RIM} strokeWidth={1.4} />
        <path d="M -18,-14 Q -46,-8 -42,16 Q -26,30 -2,24 Z" fill={SIL} />
        {/* Half-closed serene eye */}
        <path d="M -22,-4 Q -14,-1 -8,-5" fill="none" stroke={CUT} strokeWidth={3} opacity={0.85} />
        {/* Smaller modest crown */}
        <path
          d="M -24,-18 L -14,-52 L 0,-36 L 14,-56 L 26,-16 Z"
          fill={SIL}
          stroke={RIM}
          strokeWidth={1.4}
        />
        <circle cx={2} cy={-30} r={4} fill={CUT} opacity={0.8} />
      </g>

      {/* Cutout shawl/necklace details */}
      <path d="M 75,0 Q 110,20 140,-4" fill="none" stroke={CUT} strokeWidth={3} opacity={0.7} />
      <path d="M -40,26 Q 10,44 60,26" fill="none" stroke={CUT} strokeWidth={2.5} opacity={0.55} />
    </g>
  );
};
