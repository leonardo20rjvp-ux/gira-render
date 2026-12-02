import React from 'react';
import { Composition } from 'remotion';
import { Reel } from './Reel';

const FPS = 30;

export const RemotionRoot = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS * 50}
    defaultProps={{
      audio: 'L01.mp3',
      title: 'Exu e a encruzilhada',
      tag: 'MITOS DOS ORIXÁS',
      theme: { bg1: [70, 10, 10], bg2: [11, 1, 1], accent: [235, 70, 55] },
      duration: 50,
      chunks: [],
      scenes: [],
    }}
    calculateMetadata={({ props }) => ({
      durationInFrames: Math.ceil((props.duration + 0.8) * FPS),
    })}
  />
);
