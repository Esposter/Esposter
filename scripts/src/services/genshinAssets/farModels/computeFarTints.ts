import type { FarMatch } from "#src/models/genshinAssets/farModels/FarMatch";
import type { FarTints } from "#src/models/genshinAssets/farModels/FarTints";
import type { Vector } from "#src/models/shared/Vector";

import { computeMedian } from "#src/services/recreation/statistics/computeMedian";
import { mapVector } from "#src/services/shared/mapVector";

// How many points a tile of a part must share with the far models to be read off them, and how many parts must wear a
// Tile for a part they do not show to be painted as those are
const MIN_MATCHES = 8;
const MIN_PARTS = 3;
// How far from their middle a tile's points may commonly be coloured, and its parts commonly be tinted, to be one paint
const MAX_COLOUR_DEVIATION = 0.08;
const MAX_TINT_DEVIATION = 0.2;
// The darkest a channel is read as, so a black texel's tint stays a number
const MIN_COLOUR = 0.01;
const computeMedianVector = (vectors: readonly Vector[]): Vector =>
  mapVector((channel) => computeMedian(vectors.map((vector) => vector[channel])));
// Whether vectors are one value but for their noise: the middle distance from their middle is small in every channel
const checkIsAgreed = (vectors: readonly Vector[], maxDeviation: number): boolean => {
  const middle = computeMedianVector(vectors);
  const deviation = computeMedianVector(
    vectors.map((vector) => mapVector((channel) => Math.abs(vector[channel] - middle[channel]))),
  );
  return Math.max(...deviation) <= maxDeviation;
};
// The tint of each tile of each part, from the points it shares with the far models: the middle colour the game bakes
// Over the middle one its material paints. The game colours many parts by tables the install does not hold, so a tile
// Is read for each part apart
export const computeFarTints = (
  partMatches: readonly (readonly [part: string, matches: Readonly<Record<string, readonly FarMatch[]>>])[],
): FarTints => {
  const partTints = Object.fromEntries(
    partMatches.map(([part, matches]) => [
      part,
      Object.fromEntries(
        Object.entries(matches).flatMap(([tile, tileMatches]): [string, Vector][] => {
          const farColours = tileMatches.map((match) => match.farColour);
          if (tileMatches.length < MIN_MATCHES || !checkIsAgreed(farColours, MAX_COLOUR_DEVIATION)) return [];
          const colour = computeMedianVector(tileMatches.map((match) => match.colour));
          const farColour = computeMedianVector(farColours);
          return [[tile, mapVector((channel) => farColour[channel] / Math.max(MIN_COLOUR, colour[channel]))]];
        }),
      ),
    ]),
  );
  const tileTintsMap = Map.groupBy(
    Object.values(partTints).flatMap((tints) => Object.entries(tints)),
    ([tile]) => tile,
  );
  const tileTints = Object.fromEntries(
    Array.from(tileTintsMap)
      .map(([tile, entries]) => ({ tile, tints: entries.map(([, tint]) => tint) }))
      .filter(({ tints }) => tints.length >= MIN_PARTS && checkIsAgreed(tints, MAX_TINT_DEVIATION))
      .map(({ tile, tints }) => [tile, computeMedianVector(tints)]),
  );
  return { partTints, tileTints };
};
