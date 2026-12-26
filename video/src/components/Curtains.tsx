import React from "react";
import { easeInOutCubic, clamp } from "../utils/math";

interface CurtainsProps {
  /** 0 = fully open (off-screen), 1 = fully closed (meeting at center) */
  closedness: number;
  frame: number;
  chapterNumber?: number;
  chapterTitle?: string;
  /** 0..1 visibility of title card */
  titleOpacity?: number;
}

const CurtainHalf: React.FC<{
  side: "left" | "right";
  closedness: number;
  frame: number;
}> = ({ side, closedness, frame }) => {
  const c = clamp(closedness, 0, 1);
  // Each panel is 1020px wide (slight overlap at center when closed)
  const panelWidth = 1020;
  // When open (c=0), push far offscreen; when closed (c=1), meet at x=960
  const offset = (1 - c) * 980;
  const ripple = Math.sin(frame * 0.1 + (side === "left" ? 0 : 1.5)) * (c > 0.05 ? 6 : 0);

  const tx = side === "left" ? -60 - offset : 960 + offset;
  const folds = 9;
  const foldW = panelWidth / folds;

  return (
    <g transform={`translate(${tx}, 0)`}>
      {/* Main deep crimson velvet base */}
      <path
        d={`M 0,0 L ${panelWidth},0 L ${panelWidth + ripple * (side === "left" ? 1 : 0)},1080 L ${ripple * (side === "right" ? 1 : 0)},1080 Z`}
        fill="#5c0b14"
      />

      {/* Rich pleated vertical folds */}
      {Array.from({ length: folds }).map((_, i) => {
        const x0 = i * foldW;
        const sway =
          Math.sin(frame * 0.08 + i * 0.9 + (side === "right" ? 2.1 : 0)) * (3 + 4 * (1 - c));
        const gradId = side === "left" ? "curtainFoldL" : "curtainFoldR";
        return (
          <path
            key={i}
            d={`M ${x0},0 L ${x0 + foldW + 2},0 L ${x0 + foldW + 2 + sway},1080 L ${x0 + sway},1080 Z`}
            fill={`url(#${gradId})`}
            opacity={i % 2 === 0 ? 0.95 : 0.78}
          />
        );
      })}

      {/* Deep inner shadow near meeting edge */}
      {side === "left" ? (
        <rect x={panelWidth - 46} y={0} width={46} height={1080} fill="url(#edgeShadowL)" />
      ) : (
        <rect x={0} y={0} width={46} height={1080} fill="url(#edgeShadowR)" />
      )}

      {/* Golden braided inner border trim */}
      <rect
        x={side === "left" ? panelWidth - 18 : 6}
        y={0}
        width={12}
        height={1080}
        fill="url(#goldCurtainTrim)"
      />

      {/* Bottom golden scalloped fringe */}
      <g>
        <rect x={0} y={1026} width={panelWidth} height={16} fill="#c48a29" opacity={0.9} />
        {Array.from({ length: 28 }).map((_, i) => (
          <line
            key={i}
            x1={i * (panelWidth / 28) + 10}
            y1={1042}
            x2={i * (panelWidth / 28) + 10 + Math.sin(frame * 0.09 + i) * 2}
            y2={1068}
            stroke="#d99d3b"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.85}
          />
        ))}
      </g>
    </g>
  );
};

export const Curtains: React.FC<CurtainsProps> = ({
  closedness,
  frame,
  chapterNumber,
  chapterTitle,
  titleOpacity = 0,
}) => {
  const c = easeInOutCubic(closedness);
  if (c <= 0.002 && titleOpacity <= 0.005) return null;

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
    >
      <defs>
        <linearGradient id="curtainFoldL" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2e0408" />
          <stop offset="32%" stopColor="#7b101b" />
          <stop offset="56%" stopColor="#991724" />
          <stop offset="82%" stopColor="#580a12" />
          <stop offset="100%" stopColor="#2a0307" />
        </linearGradient>
        <linearGradient id="curtainFoldR" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2a0307" />
          <stop offset="22%" stopColor="#580a12" />
          <stop offset="48%" stopColor="#991724" />
          <stop offset="70%" stopColor="#7b101b" />
          <stop offset="100%" stopColor="#2e0408" />
        </linearGradient>
        <linearGradient id="goldCurtainTrim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6e4312" />
          <stop offset="45%" stopColor="#f0bd59" />
          <stop offset="100%" stopColor="#7c4b14" />
        </linearGradient>
        <linearGradient id="edgeShadowL" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.62)" />
        </linearGradient>
        <linearGradient id="edgeShadowR" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(0,0,0,0.62)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </linearGradient>
        <linearGradient id="valanceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3c050b" />
          <stop offset="70%" stopColor="#85131f" />
          <stop offset="100%" stopColor="#4f070f" />
        </linearGradient>
        <filter id="titleShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx={0} dy={6} stdDeviation={12} floodColor="#000" floodOpacity={0.85} />
        </filter>
      </defs>

      {/* Left & Right moving curtains */}
      {c > 0.002 && (
        <>
          <CurtainHalf side="left" closedness={c} frame={frame} />
          <CurtainHalf side="right" closedness={c} frame={frame} />

          {/* Top red valance drape */}
          <path
            d="M 0,0 L 1920,0 L 1920,96 Q 1760,152 1600,96 Q 1440,152 1280,96 Q 1120,152 960,96 Q 800,152 640,96 Q 480,152 320,96 Q 160,152 0,96 Z"
            fill="url(#valanceGrad)"
            opacity={clamp(c * 2.2)}
          />
          <path
            d="M 0,96 Q 160,152 320,96 Q 480,152 640,96 Q 800,152 960,96 Q 1120,152 1280,96 Q 1440,152 1600,96 Q 1760,152 1920,96"
            fill="none"
            stroke="#e8b14c"
            strokeWidth={5}
            opacity={clamp(c * 2.2)}
          />
        </>
      )}

      {/* Ornate Hindi chapter title card */}
      {chapterTitle && titleOpacity > 0.005 && (
        <g opacity={titleOpacity} filter="url(#titleShadow)" transform="translate(960, 505)">
          {/* Subtle dark parchment medallion behind title */}
          <rect
            x={-470}
            y={-125}
            width={940}
            height={250}
            rx={18}
            fill="rgba(20, 6, 4, 0.9)"
            stroke="#e8b14c"
            strokeWidth={3.5}
          />
          <rect
            x={-452}
            y={-107}
            width={904}
            height={214}
            rx={12}
            fill="none"
            stroke="#a86d24"
            strokeWidth={1.6}
            strokeDasharray="8 6"
          />

          {/* Decorative golden dividers */}
          <line x1={-280} y1={-32} x2={280} y2={-32} stroke="#d99d3b" strokeWidth={1.6} opacity={0.75} />
          <polygon points="0,-40 8,-32 0,-24 -8,-32" fill="#f3c563" />

          {chapterNumber !== undefined && (
            <text
              x={0}
              y={-54}
              textAnchor="middle"
              fill="#f3c563"
              fontFamily="'Noto Sans Devanagari', sans-serif"
              fontSize={30}
              fontWeight={700}
              letterSpacing={2}
            >
              {`अध्याय ${chapterNumber}`}
            </text>
          )}

          <text
            x={0}
            y={42}
            textAnchor="middle"
            fill="#fff2d1"
            fontFamily="'Noto Serif Devanagari', 'Noto Sans Devanagari', serif"
            fontSize={72}
            fontWeight={700}
          >
            {chapterTitle}
          </text>

          <line x1={-220} y1={76} x2={220} y2={76} stroke="#d99d3b" strokeWidth={1.4} opacity={0.6} />
          <circle cx={0} cy={76} r={4} fill="#f3c563" />
        </g>
      )}
    </svg>
  );
};
