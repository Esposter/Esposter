import type { StatueSection, StatueStack } from "genshin-engine";

import {
  STACK_THIN_COLOUR,
  STACK_THIN_MAX_DISTANCE,
  STACK_THIN_MIN_DISTANCE,
  STACK_THIN_SHARE,
} from "#src/services/genshinAssets/shared/constants";
import { takeOne } from "@esposter/shared";
import { Color, MathUtils } from "three";

// How many angles and sections a stack may be thinned to, beside the ones it was fitted at
const ANGLE_COUNTS: readonly number[] = [4, 6, 8, 12, 16, 24];
const SECTION_COUNTS: readonly number[] = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48];
// The heights a band is read at, whose mean its section takes
const BAND_SAMPLES: readonly number[] = [0.1, 0.3, 0.5, 0.7, 0.9];
// A point of a stack's wall: its place across the stack's axis, then its red, green and blue as sRGB shares
type WallPoint = [x: number, z: number, radius: number, red: number, green: number, blue: number];
const mix = (first: WallPoint, second: WallPoint, share: number): WallPoint => [
  first[0] + (second[0] - first[0]) * share,
  first[1] + (second[1] - first[1]) * share,
  first[2] + (second[2] - first[2]) * share,
  first[3] + (second[3] - first[3]) * share,
  first[4] + (second[4] - first[4]) * share,
  first[5] + (second[5] - first[5]) * share,
];
// One section's ring at a turn, straight between its angles
const readRing = ({ centre: [x = 0, z = 0], colors, radii }: StatueSection, turn: number): WallPoint => {
  const angle = turn * radii.length;
  const readAngle = (index: number): WallPoint => {
    const sector = index % radii.length;
    const hex = takeOne(colors, sector);
    return [x, z, takeOne(radii, sector), (hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
  };
  return mix(readAngle(Math.floor(angle)), readAngle(Math.floor(angle) + 1), angle % 1);
};
// A stack's wall as it is drawn, read at any height and turn of it: each section's ring at its middle, the wall
// Straight between two, and past the first and the last as they are. A point holds its ring's centre and its radius
// About it
const createWallReader = (sections: readonly StatueSection[]): ((height: number, turn: number) => WallPoint) => {
  let foot = 0;
  const middles = sections.map(({ height }) => {
    foot += height;
    return foot - height / 2;
  });
  return (height, turn) => {
    const above = middles.findIndex((middle) => middle >= height);
    if (above <= 0) return readRing(takeOne(sections, above === 0 ? 0 : sections.length - 1), turn);
    const [lower, upper] = [takeOne(middles, above - 1), takeOne(middles, above)];
    return mix(
      readRing(takeOne(sections, above - 1), turn),
      readRing(takeOne(sections, above), turn),
      (height - lower) / (upper - lower),
    );
  };
};
// A stack drawn from the fewest rings and angles that hold its wall and its colours, since a fit cuts every stack
// Alike, a plain shaft as finely as a carved one: each candidate is the stack read again over even bands, and the one
// Of fewest points whose wall lies within the distance and the colour allowed of the fitted one's, by the root mean
// Square, is taken. A stack no candidate holds is left as it is
export const thinStack = (stack: StatueStack): StatueStack => {
  const { sections } = stack;
  const angleCount = sections[0]?.radii.length ?? 0;
  const total = sections.reduce((sum, { height }) => sum + height, 0);
  const radii = sections.flatMap((section) => section.radii);
  const meanRadius = radii.reduce((sum, radius) => sum + radius, 0) / radii.length;
  const allowedDistance = MathUtils.clamp(
    STACK_THIN_SHARE * Math.min(meanRadius, total),
    STACK_THIN_MIN_DISTANCE,
    STACK_THIN_MAX_DISTANCE,
  );
  const readWall = createWallReader(sections);
  const color = new Color();
  const toSections = (bandCount: number, turnCount: number): StatueSection[] =>
    Array.from({ length: bandCount }, (_band, band) => {
      const points = Array.from({ length: turnCount }, (_turn, turn): WallPoint => {
        const samples = BAND_SAMPLES.map((share) => readWall(((band + share) / bandCount) * total, turn / turnCount));
        const mean = (index: number): number =>
          samples.reduce((sum, sample) => sum + takeOne(sample, index), 0) / samples.length;
        return [mean(0), mean(1), mean(2), mean(3), mean(4), mean(5)];
      });
      const [x, z] = takeOne(points);
      return {
        centre: [x, z],
        colors: points.map((point) => color.setRGB(point[3], point[4], point[5], "srgb").getHex()),
        height: total / bandCount,
        radii: points.map((point) => point[2]),
      };
    });
  const checkIsHeld = (candidate: readonly StatueSection[]): boolean => {
    const readCandidate = createWallReader(candidate);
    let [distance, colour, foot] = [0, 0, 0];
    for (const { height } of sections) {
      for (let angle = 0; angle < angleCount; angle++) {
        const turn = angle / angleCount;
        const first = readWall(foot + height / 2, turn);
        const second = readCandidate(foot + height / 2, turn);
        const direction = turn * 2 * Math.PI;
        const radius = first[2] - second[2];
        distance +=
          (first[0] - second[0] + radius * Math.cos(direction)) ** 2 +
          (first[1] - second[1] + radius * Math.sin(direction)) ** 2;
        for (const channel of [3, 4, 5]) colour += (takeOne(first, channel) - takeOne(second, channel)) ** 2 / 3;
      }
      foot += height;
    }
    const count = sections.length * angleCount;
    return Math.sqrt(distance / count) <= allowedDistance && Math.sqrt(colour / count) <= STACK_THIN_COLOUR;
  };
  const thinned = [...SECTION_COUNTS.filter((count) => count < sections.length), sections.length]
    .flatMap((bandCount) =>
      [...ANGLE_COUNTS.filter((count) => count < angleCount), angleCount].map((turnCount) => ({
        bandCount,
        turnCount,
      })),
    )
    .toSorted(
      (firstSize, secondSize) =>
        (firstSize.bandCount + 1) * firstSize.turnCount - (secondSize.bandCount + 1) * secondSize.turnCount,
    )
    .values()
    .map(({ bandCount, turnCount }) => toSections(bandCount, turnCount))
    .find((candidate) => checkIsHeld(candidate));
  return thinned ? { ...stack, sections: thinned } : stack;
};
