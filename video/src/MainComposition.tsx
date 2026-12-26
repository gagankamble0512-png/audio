import React from "react";
import "./fonts.css";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { SceneRenderer, ShotSpec } from "./components/SceneRenderer";
import { StageFrame } from "./components/StageFrame";
import { Curtains } from "./components/Curtains";
import { SubtitleCue, Subtitles } from "./components/Subtitles";
import { CuriosityBreak } from "./components/CuriosityBreak";
import timelineData from "./data/timeline.json";
import { clamp } from "./utils/math";

interface ChapterSpec {
  number: number;
  title: string;
  start: number;
  end: number;
}

interface TimelineSpec {
  durationSec: number;
  fps: number;
  totalFrames: number;
  chapters: ChapterSpec[];
  curiosityBreak: { start: number; end: number };
  shots: ShotSpec[];
  subtitles: SubtitleCue[];
}

const timeline = timelineData as TimelineSpec;

function getCurtainState(
  timeSec: number,
  durationSec: number,
  chapters: ChapterSpec[]
): {
  closedness: number;
  chapterNumber?: number;
  chapterTitle?: string;
  titleOpacity: number;
} {
  // Very start of Chapter 1
  const ch1 = chapters[0];
  if (ch1 && timeSec < 2.6) {
    if (timeSec < 1.35) {
      return {
        closedness: 1,
        chapterNumber: ch1.number,
        chapterTitle: ch1.title,
        titleOpacity: clamp(timeSec / 0.35),
      };
    }
    const openT = (timeSec - 1.35) / 1.25;
    return {
      closedness: 1 - openT,
      chapterNumber: ch1.number,
      chapterTitle: ch1.title,
      titleOpacity: clamp(1 - (timeSec - 1.35) / 0.65),
    };
  }

  // Transitions between chapters (close at end of prev chapter, show title, open for next chapter)
  for (let i = 1; i < chapters.length; i++) {
    const ch = chapters[i];
    const closeStart = ch.start - 1.1;
    const holdStart = ch.start - 0.15;
    const openStart = ch.start + 0.95;
    const openEnd = ch.start + 2.05;

    if (timeSec >= closeStart && timeSec < holdStart) {
      const t = (timeSec - closeStart) / (holdStart - closeStart);
      return {
        closedness: clamp(t),
        chapterNumber: ch.number,
        chapterTitle: ch.title,
        titleOpacity: clamp((t - 0.6) / 0.4),
      };
    }
    if (timeSec >= holdStart && timeSec < openStart) {
      return {
        closedness: 1,
        chapterNumber: ch.number,
        chapterTitle: ch.title,
        titleOpacity: 1,
      };
    }
    if (timeSec >= openStart && timeSec < openEnd) {
      const t = (timeSec - openStart) / (openEnd - openStart);
      return {
        closedness: 1 - clamp(t),
        chapterNumber: ch.number,
        chapterTitle: ch.title,
        titleOpacity: clamp(1 - t * 1.8),
      };
    }
  }

  // Ending close of final chapter curtains
  const endCloseStart = durationSec - 1.85;
  if (timeSec >= endCloseStart) {
    const t = clamp((timeSec - endCloseStart) / 1.5);
    return {
      closedness: t,
      titleOpacity: 0,
    };
  }

  return { closedness: 0, titleOpacity: 0 };
}

export const MainComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  // Locate active 2-second shot
  const shots = timeline.shots;
  let activeShot = shots[shots.length - 1];
  for (let i = 0; i < shots.length; i++) {
    if (timeSec >= shots[i].start && timeSec < shots[i].end) {
      activeShot = shots[i];
      break;
    }
  }

  const shotDur = Math.max(0.1, activeShot.end - activeShot.start);
  const localProgress = clamp((timeSec - activeShot.start) / shotDur, 0, 1);

  // Subtle cross-fade flash at shot boundaries? No—crisp theatrical cut every 2s keeps energy high
  const curtainState = getCurtainState(timeSec, timeline.durationSec, timeline.chapters);

  // Curiosity break overlay (4-second suspense scene)
  const cb = timeline.curiosityBreak;
  const cbDur = Math.max(0.1, cb.end - cb.start);
  const cbProgress =
    timeSec >= cb.start && timeSec <= cb.end
      ? clamp((timeSec - cb.start) / cbDur, 0, 1)
      : 0;
  const inCuriosity = cbProgress > 0 && cbProgress < 1;

  return (
    <div
      style={{
        position: "relative",
        width: 1920,
        height: 1080,
        overflow: "hidden",
        backgroundColor: "#0d0603",
      }}
    >
      {/* Active moving shadow-puppet scene */}
      <SceneRenderer shot={activeShot} localProgress={localProgress} globalFrame={frame} />

      {/* 4-second dramatic curiosity break */}
      {inCuriosity && <CuriosityBreak progress={cbProgress} frame={frame} />}

      {/* Ornate traditional shadow-puppet stage border + flickering diyas */}
      <StageFrame frame={frame} />

      {/* Hindi Devanagari subtitles synced to Whisper transcript */}
      <Subtitles
        timeSec={timeSec}
        cues={timeline.subtitles}
        hidden={curtainState.closedness > 0.65 || inCuriosity}
      />

      {/* Red velvet theater curtains opening/closing per chapter */}
      <Curtains
        closedness={curtainState.closedness}
        frame={frame}
        chapterNumber={curtainState.chapterNumber}
        chapterTitle={curtainState.chapterTitle}
        titleOpacity={curtainState.titleOpacity}
      />
    </div>
  );
};
