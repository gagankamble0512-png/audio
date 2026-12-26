import React from "react";

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

export const Subtitles: React.FC<{
  timeSec: number;
  cues: SubtitleCue[];
  hidden?: boolean;
}> = ({ timeSec, cues, hidden = false }) => {
  if (hidden) return null;

  const active = cues.find((c) => timeSec >= c.start && timeSec < c.end);
  if (!active || !active.text.trim()) return null;

  const fadeIn = Math.min(1, (timeSec - active.start) / 0.14);
  const fadeOut = Math.min(1, (active.end - timeSec) / 0.14);
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 66,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        opacity,
        padding: "0 130px",
      }}
    >
      <div
        style={{
          background: "rgba(15, 6, 3, 0.78)",
          border: "1.5px solid rgba(224, 158, 62, 0.5)",
          borderRadius: 12,
          padding: "10px 30px",
          maxWidth: 1520,
          textAlign: "center",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.7)",
        }}
      >
        <span
          style={{
            fontFamily: "'Noto Sans Devanagari', sans-serif",
            fontSize: 42,
            fontWeight: 700,
            lineHeight: 1.4,
            color: "#fff3d6",
            textShadow: "0 2px 6px rgba(0,0,0,0.95), 0 0 12px rgba(255,160,50,0.25)",
          }}
        >
          {active.text}
        </span>
      </div>
    </div>
  );
};
