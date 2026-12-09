import { PARTICLE_SVGS } from "../VoteFeedback/particles";

const BURST_COUNT = 36;
const DRIFT_COUNT = 4;
const FRAME_SIZES_PX = [4, 5, 5, 6, 7, 9];
const FRAME_ROTATIONS_DEG = [20, 35, 45, 45, 60];
const FRAME_COLOR_CLASS_NAMES = ["bg-positive-18", "bg-secondary-11", "bg-positive-11", "bg-negative-11", "bg-primary-10"];
const FRAME_SPARKLE_EVERY = 3;
const FRAME_SLOT_JITTER = 0.3;
const FRAME_MAX_SLOTS_PER_SEGMENT = 10;

type FrameSide = "top" | "right" | "bottom" | "left";

interface FrameSegment {
  side: FrameSide;
  fromPct: number;
  toPct: number;
  count: number;
}

const FRAME_SEGMENTS: FrameSegment[] = [
  { side: "top", fromPct: 2, toPct: 34, count: 4 },
  { side: "top", fromPct: 66, toPct: 98, count: 4 },
  { side: "right", fromPct: 4, toPct: 96, count: 6 },
  { side: "left", fromPct: 4, toPct: 96, count: 6 },
  { side: "bottom", fromPct: 6, toPct: 94, count: 5 },
];

export interface WinnerBurstPiece {
  index: number;
  src: string;
  size: number;
  leftPct: number;
  riseY: number;
  fallY: number;
  driftX: number;
  spinDeg: number;
  duration: number;
  delay: number;
}

interface WinnerFramePiece {
  index: number;
  left: string;
  top: string;
  size: number;
  colorClassName: string;
  rotateDeg: number;
  sparkles: boolean;
  delayS: number;
  durationS: number;
}

export interface WinnerDriftPiece {
  index: number;
  src: string;
  size: number;
  leftPct: number;
  swayPx: number;
  spinDeg: number;
  durationS: number;
  delayS: number;
}

const rand = (index: number, salt: number): number => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const pickSvg = (index: number): string =>
  PARTICLE_SVGS[Math.floor(rand(index, 1) * PARTICLE_SVGS.length) % PARTICLE_SVGS.length];

const pick = <T>(options: readonly T[], roll: number): T =>
  options[Math.floor(roll * options.length) % options.length];

const framePosition = (side: FrameSide, alongPct: number, outPx: number): Pick<WinnerFramePiece, "left" | "top"> => {
  switch (side) {
    case "top":
      return { left: `${alongPct}%`, top: `${-outPx}px` };
    case "right":
      return { left: `calc(100% + ${outPx}px)`, top: `${alongPct}%` };
    case "bottom":
      return { left: `${alongPct}%`, top: `calc(100% + ${outPx}px)` };
    case "left":
      return { left: `${-outPx}px`, top: `${alongPct}%` };
  }
};

const spinDirection = (index: number, salt: number): number => (rand(index, salt) < 0.5 ? -1 : 1);

export const WINNER_BURST_PIECES: WinnerBurstPiece[] = Array.from({ length: BURST_COUNT }, (_, index) => {
  const leftPct = lerp(8, 92, rand(index, 2));
  const outward = (leftPct - 50) / 50;
  return {
    index,
    src: pickSvg(index),
    size: Math.round(lerp(7, 13, rand(index, 3))),
    leftPct,
    riseY: -lerp(50, 140, rand(index, 4)),
    fallY: lerp(90, 220, rand(index, 5)),
    driftX: outward * lerp(40, 120, rand(index, 6)) + (rand(index, 7) - 0.5) * 40,
    spinDeg: spinDirection(index, 8) * lerp(240, 720, rand(index, 9)),
    duration: lerp(1.8, 2.6, rand(index, 10)),
    delay: rand(index, 11) * 0.25,
  };
});

export const WINNER_DRIFT_PIECES: WinnerDriftPiece[] = Array.from({ length: DRIFT_COUNT }, (_, index) => {
  const isLeftBand = index % 2 === 0;
  const durationS = lerp(6, 10, rand(index, 12));
  return {
    index,
    src: pickSvg(index + BURST_COUNT),
    size: Math.round(lerp(6, 11, rand(index, 13))),
    leftPct: isLeftBand ? lerp(-7, 6, rand(index, 14)) : lerp(94, 107, rand(index, 14)),
    swayPx: (isLeftBand ? -1 : 1) * lerp(6, 18, rand(index, 15)),
    spinDeg: spinDirection(index, 16) * lerp(180, 540, rand(index, 17)),
    durationS,
    delayS: -rand(index, 18) * durationS,
  };
});

export const WINNER_FRAME_PIECES: WinnerFramePiece[] = FRAME_SEGMENTS.flatMap((segment, segmentIndex) =>
  Array.from({ length: segment.count }, (_, slot) => {
    const index = segmentIndex * FRAME_MAX_SLOTS_PER_SEGMENT + slot;
    const slotJitter = (rand(index, 20) - 0.5) * 2 * FRAME_SLOT_JITTER;
    const alongPct = lerp(segment.fromPct, segment.toPct, (slot + 0.5 + slotJitter) / segment.count);
    return {
      index,
      ...framePosition(segment.side, Math.round(alongPct), Math.round(lerp(-5, 7, rand(index, 22)))),
      size: pick(FRAME_SIZES_PX, rand(index, 23)),
      colorClassName: pick(FRAME_COLOR_CLASS_NAMES, rand(index, 24)),
      rotateDeg: pick(FRAME_ROTATIONS_DEG, rand(index, 25)),
      sparkles: index % FRAME_SPARKLE_EVERY === 0,
      delayS: Math.round(rand(index, 26) * 50) / 10,
      durationS: lerp(5, 6.5, rand(index, 27)),
    };
  }),
);
