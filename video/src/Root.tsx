import React from "react";
import { Composition } from "remotion";
import { MainComposition } from "./MainComposition";
import timelineData from "./data/timeline.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HanumanVideo"
        component={MainComposition}
        durationInFrames={timelineData.totalFrames}
        fps={timelineData.fps}
        width={1920}
        height={1080}
      />
    </>
  );
};
