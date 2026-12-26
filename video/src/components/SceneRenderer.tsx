import React from "react";
import { MoodPalette, StageBackground } from "./StageBackground";
import { BalHanuman, HeroHanuman, RestingHanuman } from "./puppets/Hanuman";
import {
  BhimaWarrior,
  IndraVajra,
  MataSita,
  RamaSilhouette,
  SuryaDisk,
  VayuDeity,
} from "./puppets/Deities";
import {
  AshokCanopy,
  Clouds,
  FlyingBirds,
  LankaFort,
  LightningBolt,
  Mountains,
  OceanWaves,
  SacredMandala,
  TempleBellArch,
} from "./puppets/Environments";
import { lerp } from "../utils/math";

export type SceneKind =
  | "mystery_hanuman"
  | "mystery_eye_cosmic"
  | "mystery_mountains_dawn"
  | "bal_hanuman_sun_leap"
  | "bal_hanuman_sun_close"
  | "indra_vajra_storm"
  | "bal_hanuman_fall_vayu"
  | "devas_blessing_mandala"
  | "hanuman_ocean_launch"
  | "hanuman_ocean_fly_wide"
  | "hanuman_ocean_fly_close"
  | "lanka_horizon_approach"
  | "ashok_vatika_sita"
  | "sita_blessing_hanuman"
  | "bhima_meets_tail"
  | "bhima_straining_tail"
  | "hanuman_vishwaroop"
  | "temple_bell_proof"
  | "rama_hanuman_finale"
  | "footprint_scroll_proof";

export type CameraMove =
  | "zoom_in"
  | "zoom_out"
  | "pan_left"
  | "pan_right"
  | "tilt_up"
  | "tilt_down"
  | "push_right"
  | "push_left";

export interface ShotSpec {
  id: number;
  start: number;
  end: number;
  chapter: number;
  scene: SceneKind;
  camera: CameraMove;
  mood: MoodPalette;
  label?: string;
  flipX?: boolean;
  lightning?: boolean;
  bellRing?: number;
}

function getCameraTransform(camera: CameraMove, t: number): { scale: number; tx: number; ty: number } {
  switch (camera) {
    case "zoom_in":
      return { scale: lerp(1.0, 1.13, t), tx: 0, ty: lerp(0, -10, t) };
    case "zoom_out":
      return { scale: lerp(1.14, 1.0, t), tx: 0, ty: lerp(-8, 0, t) };
    case "pan_left":
      return { scale: 1.1, tx: lerp(55, -55, t), ty: 0 };
    case "pan_right":
      return { scale: 1.1, tx: lerp(-55, 55, t), ty: 0 };
    case "tilt_up":
      return { scale: 1.1, tx: 0, ty: lerp(36, -36, t) };
    case "tilt_down":
      return { scale: 1.1, tx: 0, ty: lerp(-36, 36, t) };
    case "push_right":
      return { scale: lerp(1.02, 1.14, t), tx: lerp(-35, 30, t), ty: 0 };
    case "push_left":
      return { scale: lerp(1.02, 1.14, t), tx: lerp(35, -30, t), ty: 0 };
  }
}

export const SceneRenderer: React.FC<{
  shot: ShotSpec;
  localProgress: number; // 0..1 within this ~2s shot
  globalFrame: number;
}> = ({ shot, localProgress, globalFrame }) => {
  const cam = getCameraTransform(shot.camera, localProgress);
  const f = globalFrame;

  // Lightning flash envelope for storm/Vajra shots
  let lightningFlash = 0;
  if (shot.lightning) {
    const spike1 = Math.exp(-Math.pow((localProgress - 0.28) / 0.045, 2));
    const spike2 = 0.75 * Math.exp(-Math.pow((localProgress - 0.56) / 0.035, 2));
    lightningFlash = Math.min(1, spike1 + spike2);
  }

  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: 1920, height: 1080, overflow: "hidden" }}>
      <StageBackground
        frame={f}
        mood={shot.mood}
        lightX={shot.scene === "bal_hanuman_sun_close" ? 66 : 50}
        lightY={shot.scene === "bal_hanuman_sun_leap" ? 34 : 44}
        lightningFlash={lightningFlash}
      />

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <g
          transform={`translate(${960 + cam.tx}, ${540 + cam.ty}) scale(${cam.scale}) translate(-960, -540)`}
        >
          {shot.scene === "mystery_hanuman" && (
            <>
              <SacredMandala x={960} y={470} r={340} frame={f} opacity={0.32} />
              <Clouds frame={f} speed={0.8} yOffset={-20} />
              <Mountains frame={f} panSpeed={0.35} yBase={880} />
              <HeroHanuman
                x={960}
                y={585 + Math.sin(f * 0.06) * 10}
                scale={1.45}
                flipX={shot.flipX}
                frame={f}
                pose="stand"
              />
            </>
          )}

          {shot.scene === "mystery_eye_cosmic" && (
            <>
              <SacredMandala x={960} y={460} r={420} frame={f * 1.4} opacity={0.42} />
              <SacredMandala x={960} y={460} r={240} frame={-f * 1.8} opacity={0.5} />
              {/* Stylized mystic silhouette stars */}
              {Array.from({ length: 18 }).map((_, i) => {
                const a = (i / 18) * Math.PI * 2 + f * 0.008;
                const rad = 320 + (i % 3) * 95;
                const sx = 960 + Math.cos(a) * rad;
                const sy = 460 + Math.sin(a) * rad * 0.72;
                const p = 0.5 + 0.5 * Math.sin(f * 0.09 + i);
                return <circle key={i} cx={sx} cy={sy} r={3 + p * 3} fill="#ffe4a3" opacity={0.5 * p} />;
              })}
              {/* Bold mythic silhouette profile */}
              <HeroHanuman
                x={960}
                y={690 + Math.sin(f * 0.05) * 6}
                scale={1.85}
                flipX={shot.flipX}
                frame={f}
                pose="stand"
              />
            </>
          )}

          {shot.scene === "mystery_mountains_dawn" && (
            <>
              <SuryaDisk x={960} y={560} r={160} frame={f} pulse={0.96 + 0.04 * Math.sin(f * 0.07)} />
              <Clouds frame={f} speed={0.55} yOffset={-30} />
              <FlyingBirds frame={f} count={7} yBase={320} />
              <Mountains frame={f} panSpeed={0.55} yBase={840} />
              {/* Lone heroic silhouette atop distant peak */}
              <HeroHanuman x={960} y={540} scale={0.78} flipX={shot.flipX} frame={f} pose="stand" />
            </>
          )}

          {shot.scene === "bal_hanuman_sun_leap" && (
            <>
              <SuryaDisk x={1380} y={280} r={195} frame={f} pulse={1.0 + 0.05 * Math.sin(f * 0.12)} />
              <Clouds frame={f} speed={1.5} yOffset={60} />
              <Mountains frame={f} panSpeed={0.9} yBase={920} />
              {/* Dynamic diagonal upward flight lines */}
              {[0, 1, 2, 3, 4].map((i) => (
                <line
                  key={i}
                  x1={220 + i * 90 + localProgress * 120}
                  y1={760 - i * 45 - localProgress * 90}
                  x2={420 + i * 90 + localProgress * 120}
                  y2={660 - i * 45 - localProgress * 90}
                  stroke="#ffe29e"
                  strokeWidth={2.5}
                  opacity={0.35}
                  strokeLinecap="round"
                />
              ))}
              <BalHanuman
                x={lerp(560, 960, localProgress)}
                y={lerp(660, 410, localProgress)}
                scale={1.38}
                frame={f}
                pose="fly"
              />
            </>
          )}

          {shot.scene === "bal_hanuman_sun_close" && (
            <>
              <SuryaDisk x={1260} y={420} r={290} frame={f * 1.4} pulse={1.02 + 0.04 * Math.sin(f * 0.15)} />
              <Clouds frame={f} speed={1.1} yOffset={120} />
              <BalHanuman
                x={lerp(690, 840, localProgress)}
                y={lerp(530, 460, localProgress) + Math.sin(f * 0.14) * 14}
                scale={1.85}
                frame={f}
                pose="reach"
              />
            </>
          )}

          {shot.scene === "indra_vajra_storm" && (
            <>
              <Clouds frame={f} speed={1.6} dark yOffset={-60} />
              <Clouds frame={f + 40} speed={1.2} dark yOffset={120} />
              <Mountains frame={f} panSpeed={0.35} yBase={930} />
              <IndraVajra
                x={620}
                y={380}
                scale={1.28}
                frame={f}
                strikeProgress={Math.min(1, localProgress * 1.5)}
              />
              <LightningBolt
                x1={730}
                y1={360}
                x2={1280}
                y2={610}
                intensity={Math.max(0.25, lightningFlash)}
              />
              <BalHanuman
                x={lerp(1220, 1320, localProgress)}
                y={lerp(520, 620, localProgress)}
                scale={1.2}
                flipX
                frame={f}
                pose="fall"
              />
            </>
          )}

          {shot.scene === "bal_hanuman_fall_vayu" && (
            <>
              <Clouds frame={f} speed={2.1} dark yOffset={-20} />
              <Mountains frame={f} panSpeed={0.4} yBase={890} />
              {/* Swirling golden Vayu aura catching Bal Hanuman */}
              <VayuDeity
                x={lerp(760, 1020, localProgress)}
                y={lerp(420, 560, localProgress)}
                scale={1.45}
                frame={f}
              />
              <BalHanuman
                x={lerp(810, 1060, localProgress)}
                y={lerp(400, 540, localProgress)}
                scale={1.1}
                frame={f}
                pose="sit"
              />
            </>
          )}

          {shot.scene === "devas_blessing_mandala" && (
            <>
              <SacredMandala x={960} y={460} r={370} frame={f * 1.2} opacity={0.5} />
              {/* Divine blessing sunbeams from above */}
              {[-300, -150, 0, 150, 300].map((dx, i) => (
                <polygon
                  key={i}
                  points={`${960 + dx * 0.25},0 ${960 + dx * 0.25 + 38},0 ${960 + dx + 120},1080 ${960 + dx - 60},1080`}
                  fill="#ffe29a"
                  opacity={0.1 + 0.04 * Math.sin(f * 0.09 + i)}
                />
              ))}
              <Mountains frame={f} panSpeed={0.2} yBase={920} />
              <BalHanuman x={960} y={560 + Math.sin(f * 0.07) * 12} scale={1.48} frame={f} pose="sit" />
            </>
          )}

          {shot.scene === "hanuman_ocean_launch" && (
            <>
              <SuryaDisk x={1520} y={320} r={120} frame={f} />
              <OceanWaves frame={f} speed={1.4} yBase={780} />
              {/* Dramatic cliff rock on left */}
              <path
                d="M 0,1080 L 0,460 L 320,520 L 520,660 L 640,860 L 680,1080 Z"
                fill="#0d0603"
                stroke="#c87d2c"
                strokeWidth={2}
              />
              <FlyingBirds frame={f} count={5} yBase={280} />
              <HeroHanuman
                x={lerp(420, 740, localProgress)}
                y={lerp(500, 330, localProgress)}
                scale={1.32}
                frame={f}
                pose="leap"
              />
            </>
          )}

          {shot.scene === "hanuman_ocean_fly_wide" && (
            <>
              <Clouds frame={f} speed={2.5} yOffset={-10} />
              <OceanWaves frame={f} speed={2.2} yBase={760} />
              {/* Speed wind lines rushing left */}
              {Array.from({ length: 8 }).map((_, i) => {
                const lx = ((1920 - ((f * 18 + i * 260) % 2100)) + 2100) % 2100 - 100;
                const ly = 240 + i * 62;
                return (
                  <line
                    key={i}
                    x1={lx}
                    y1={ly}
                    x2={lx + 180}
                    y2={ly}
                    stroke="#ffe19c"
                    strokeWidth={2.5}
                    opacity={0.32}
                    strokeLinecap="round"
                  />
                );
              })}
              <HeroHanuman
                x={lerp(720, 1140, localProgress)}
                y={390 + Math.sin(f * 0.14) * 20}
                scale={1.18}
                frame={f}
                pose="fly"
              />
            </>
          )}

          {shot.scene === "hanuman_ocean_fly_close" && (
            <>
              <Clouds frame={f} speed={3.2} yOffset={80} />
              <OceanWaves frame={f} speed={2.9} yBase={860} />
              <HeroHanuman
                x={920 + Math.sin(f * 0.12) * 24}
                y={465 + Math.cos(f * 0.1) * 18}
                scale={1.68}
                frame={f}
                pose="fly"
              />
            </>
          )}

          {shot.scene === "lanka_horizon_approach" && (
            <>
              <Clouds frame={f} speed={1.5} yOffset={-30} />
              <LankaFort x={1380} y={760} scale={1.38} frame={f} />
              <OceanWaves frame={f} speed={1.6} yBase={790} />
              <HeroHanuman
                x={lerp(420, 820, localProgress)}
                y={lerp(310, 440, localProgress)}
                scale={lerp(1.25, 0.92, localProgress)}
                frame={f}
                pose="fly"
              />
            </>
          )}

          {shot.scene === "ashok_vatika_sita" && (
            <>
              <SacredMandala x={1180} y={560} r={240} frame={f * 0.7} opacity={0.28} />
              <FlyingBirds frame={f} count={6} yBase={290} />
              <Mountains frame={f} panSpeed={0.18} yBase={890} />
              <AshokCanopy frame={f} />
              <MataSita x={1180} y={660} scale={1.45} frame={f} blessingGlow={0.8} />
            </>
          )}

          {shot.scene === "sita_blessing_hanuman" && (
            <>
              <SacredMandala x={960} y={480} r={340} frame={f * 0.8} opacity={0.34} />
              <FlyingBirds frame={f} count={4} yBase={260} />
              <AshokCanopy frame={f} />
              {/* Warm blessing arc between Sita and Hanuman */}
              <path
                d="M 1100,590 Q 920,440 720,600"
                fill="none"
                stroke="#ffe194"
                strokeWidth={5}
                strokeDasharray="10 10"
                opacity={0.45 + 0.25 * Math.sin(f * 0.14)}
              />
              <MataSita x={1180} y={665} scale={1.38} frame={f} blessingGlow={1} />
              <HeroHanuman
                x={680}
                y={640 + Math.sin(f * 0.06) * 6}
                scale={1.12}
                frame={f}
                pose="bow"
                withGada={false}
              />
            </>
          )}

          {shot.scene === "bhima_meets_tail" && (
            <>
              <Clouds frame={f} speed={0.5} yOffset={-40} />
              <Mountains frame={f} panSpeed={0.22} yBase={840} />
              {/* Warm amber lit forest trail floor below tail */}
              <rect x={-100} y={845} width={2120} height={320} fill="#0d0603" />
              <RestingHanuman x={1360} y={715} scale={1.25} frame={f} tailExtend={1.18} />
              <BhimaWarrior
                x={lerp(420, 560, localProgress)}
                y={640}
                scale={1.12}
                frame={f}
                strain={0}
              />
            </>
          )}

          {shot.scene === "bhima_straining_tail" && (
            <>
              <Mountains frame={f} panSpeed={0.08} yBase={840} />
              <rect x={-100} y={845} width={2120} height={320} fill="#0d0603" />
              {/* Energy glow ripple where Bhima tries to lift tail */}
              <ellipse
                cx={680}
                cy={780}
                rx={135 + Math.sin(f * 0.4) * 20}
                ry={26}
                fill="rgba(255, 200, 90, 0.34)"
              />
              <RestingHanuman x={1420} y={715} scale={1.25} frame={f} tailExtend={1.38} />
              <BhimaWarrior
                x={615}
                y={648}
                scale={1.24}
                frame={f}
                strain={0.6 + 0.4 * Math.sin(f * 0.25)}
              />
            </>
          )}

          {shot.scene === "hanuman_vishwaroop" && (
            <>
              <SacredMandala x={1080} y={420} r={460} frame={f * 1.1} opacity={0.45} />
              <Mountains frame={f} panSpeed={0.15} yBase={890} />
              {/* Towering giant Hanuman silhouette */}
              <HeroHanuman
                x={1080}
                y={640}
                scale={2.35}
                flipX
                frame={f}
                pose="stand"
              />
              {/* Small humbled Bhima silhouette gazing upward */}
              <BhimaWarrior x={460} y={785} scale={0.68} frame={f} strain={0} />
            </>
          )}

          {shot.scene === "temple_bell_proof" && (
            <>
              <SacredMandala x={960} y={540} r={340} frame={f * 0.7} opacity={0.34} />
              <Mountains frame={f} panSpeed={0.12} yBase={920} />
              <TempleBellArch frame={f} bellRing={shot.bellRing ?? 0.9} />
              <HeroHanuman x={960} y={660} scale={1.08} frame={f} pose="bow" withGada={false} />
            </>
          )}

          {shot.scene === "rama_hanuman_finale" && (
            <>
              <SuryaDisk x={960} y={440} r={220} frame={f * 0.8} pulse={0.98 + 0.03 * Math.sin(f * 0.06)} />
              <SacredMandala x={960} y={440} r={390} frame={-f * 0.5} opacity={0.35} />
              <Mountains frame={f} panSpeed={0.14} yBase={890} />
              <RamaSilhouette x={760} y={625} scale={1.32} frame={f} />
              <HeroHanuman x={1150} y={670} scale={1.12} flipX frame={f} pose="bow" withGada={false} />
            </>
          )}

          {shot.scene === "footprint_scroll_proof" && (
            <>
              <SacredMandala x={960} y={490} r={360} frame={f * 0.8} opacity={0.38} />
              <Mountains frame={f} panSpeed={0.28} yBase={890} />
              <FlyingBirds frame={f} count={6} yBase={320} />
              {/* Sacred glowing manuscript / lotus pedestal silhouette */}
              <g transform={`translate(960, 560)`}>
                <ellipse cx={0} cy={140} rx={260} ry={40} fill="#0d0603" stroke="#d18934" strokeWidth={2} />
                <path
                  d="M -210,-120 Q 0,-150 210,-120 L 210,120 Q 0,90 -210,120 Z"
                  fill="#0d0603"
                  stroke="#f0b64f"
                  strokeWidth={3.5}
                />
                {/* Ornate sacred emblem cutout representing Om / eternal proof */}
                <circle cx={0} cy={-10} r={68} fill="none" stroke="#ffbf5c" strokeWidth={4} opacity={0.85} />
                <text
                  x={0}
                  y={16}
                  textAnchor="middle"
                  fill="#ffd982"
                  fontFamily="'Noto Serif Devanagari', serif"
                  fontSize={76}
                  fontWeight={700}
                >
                  ॐ
                </text>
                <line x1={-150} y1={-82} x2={150} y2={-82} stroke="#c88732" strokeWidth={2} opacity={0.6} />
                <line x1={-150} y1={72} x2={150} y2={72} stroke="#c88732" strokeWidth={2} opacity={0.6} />
              </g>
            </>
          )}
        </g>
      </svg>
    </div>
  );
};
