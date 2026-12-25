import type { GroundPiece } from "#src/models/genshinAssets/fit/GroundPiece";
import type { GroundPieceFit } from "#src/models/genshinAssets/fit/GroundPieceFit";
import type { GroundSource } from "#src/models/genshinAssets/fit/GroundSource";
import type { TerrainResidualGrid } from "#src/models/genshinAssets/fit/TerrainResidualGrid";
import type { RegionGround } from "genshin-world";

import { computeGroundBounds } from "#src/services/genshinAssets/fit/computeGroundBounds";
import { computeLagDifference } from "#src/services/genshinAssets/fit/computeLagDifference";
import { computeMisses } from "#src/services/genshinAssets/fit/computeMisses";
import { computeTerrainDetail } from "#src/services/genshinAssets/fit/computeTerrainDetail";
import { fitGaussianHills } from "#src/services/genshinAssets/fit/fitGaussianHills";
import { fitTerrainCliffs } from "#src/services/genshinAssets/fit/fitTerrainCliffs";
import { fitTerrainPlateaus } from "#src/services/genshinAssets/fit/fitTerrainPlateaus";
import { fitTerrainResidual } from "#src/services/genshinAssets/fit/fitTerrainResidual";
import { fitTerrainResidualFade } from "#src/services/genshinAssets/fit/fitTerrainResidualFade";
import { fitTerrainRidges } from "#src/services/genshinAssets/fit/fitTerrainRidges";
import { getTerrainResidualShare } from "#src/services/genshinAssets/fit/getTerrainResidualShare";
import { mapTerrainResidualGrid } from "#src/services/genshinAssets/fit/mapTerrainResidualGrid";
import { readGroundFootprints } from "#src/services/genshinAssets/fit/readGroundFootprints";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { selectBarSamples } from "#src/services/genshinAssets/fit/selectBarSamples";
import { smoothTerrainGrid } from "#src/services/genshinAssets/fit/smoothTerrainGrid";
import { toGroundPieceSamples } from "#src/services/genshinAssets/fit/toGroundPieceSamples";
import { FITTED_DECIMALS, GROUND_GATE_SAMPLES } from "#src/services/genshinAssets/shared/constants";
import { computeExtentGap } from "#src/services/genshinAssets/world/computeExtentGap";
import { toCapitalWorldPlace } from "#src/services/genshinAssets/world/toCapitalWorldPlace";
import { toPointExtent } from "#src/services/genshinAssets/world/toPointExtent";
import { computeMean } from "#src/services/recreation/statistics/computeMean";
import { computeRootMeanSquare } from "#src/services/recreation/statistics/computeRootMeanSquare";
import { createGaussianHillsHeight, createTerrainShapeHeight, sampleTerrainResidualFade } from "genshin-engine";
import { regionGroundSchema } from "genshin-world/definitions";

// The distance between a piece's samples, and the distance from its centre a sample weighs half of one at the centre,
// In metres
const GROUND_STEP = 6;
const GROUND_FALLOFF = 200;
// The hills' widths, widest first, down to the knolls round the oak and the statue
const GROUND_WIDTHS = [200, 120, 70, 40, 24, 14];
// The distance from a place a city is looked for at, in metres, and the distance from it its footprint is read within
const GROUND_BAR_RADIUS = 60;
// The distances round the piece's centre its fit's error is reported within
const GROUND_ERROR_BANDS = [GROUND_BAR_RADIUS, 150, 300, 700];
// The side of the residual's fade cells, in metres: the residual is drawn by how far the ground above it misses in each
// Against the piece's gate, and faded in over one past the bar's radius
const GROUND_FADE_CELL_SIZE = 64;
// A piece of a region's ground as our Gaussian hills over its terrain tiles' heightfields, in the world's axes round
// The oak's foot, which every region shares: Three's, x as the game's and z its mirror, every height over the foot's.
// Fitted over the samples of its square inside `checkIsInside`, so no piece runs
// Into another's outline. The piece's own ground is its gate's and its bar's: the gate is the RMS of its detail finer
// Than the fit's step over the samples the bar is read on, the roughness no hill of the fit's widths follows, and the
// Bar is the RMS of its hills and features, without the residual, over the same samples. A capital's city is no piece's
// Own ground: inside it the fit takes the land the city stands on, its tiles smoothed at the narrowest hills' width,
// And its buildings and plazas own the tiers and walls over it. Returns the piece's hills, the plateaus, cliffs and
// Ridges the hills leave, the residual's noise faded out where they hold against the gate and the heights they stand
// Between, as the record of the piece under its key, with a report holding the gate, the bar against it and the
// Composed ground's error with and without the residual, and a piece whose bar misses its gate, or reads on too few
// Samples, is refused: it returns no record, and its report names it
export const fitGroundPiece = async (piece: GroundPiece, source: GroundSource): Promise<GroundPieceFit> => {
  const { getGameHeight, origin } = source;
  const [originX, originY, originZ] = origin;
  const { centre, checkIsInside, half, key } = piece;
  const getCentreDistance = (x: number, z: number): number => Math.hypot(x - centre.x, z - centre.z);
  const { cityAreas, footprints } = await readGroundFootprints(source, centre, half, GROUND_BAR_RADIUS);
  // How far a place stands from the nearest of the cities' areas, none inside one
  const getCityDistance = (x: number, z: number): number => {
    const place = toCapitalWorldPlace({ x, z }, origin);
    const placeExtent = toPointExtent(place);
    return Math.min(...cityAreas.map(({ extent }) => computeExtentGap(extent, placeExtent)));
  };
  const size = Math.floor((2 * half) / GROUND_STEP) + 1;
  const tileGrid = mapTerrainResidualGrid(
    {
      originX: centre.x - half,
      originZ: centre.z - half,
      size,
      step: GROUND_STEP,
      values: new Float64Array(size * size),
    },
    (x, z) => (checkIsInside(x, z) ? getGameHeight(originX + x, originZ - z) - originY : Number.NaN),
  );
  const cityDistances = mapTerrainResidualGrid(tileGrid, getCityDistance).values;
  // The piece's own ground, NaN inside a city, and the land a city stands on: its tiles smoothed at the narrowest
  // Hills' width, which holds none of its tiers and walls
  const naturalGrid = {
    ...tileGrid,
    values: tileGrid.values.map((height, index) => (cityDistances[index] === 0 ? Number.NaN : height)),
  };
  // A piece whose gate reads on fewer samples than the gate needs, or on none, is refused before its hills are fitted
  const sampleCount = selectBarSamples(naturalGrid).length;
  if (sampleCount < GROUND_GATE_SAMPLES)
    return {
      build: {
        notes: [
          sampleCount === 0
            ? `${key}: refused, no terrain under its ground`
            : `${key}: refused, ${sampleCount} samples under its ground against the ${GROUND_GATE_SAMPLES} its gate needs`,
        ],
        objects: {},
      },
      isHeld: false,
      key,
      sampleCount,
    };
  const cityLand = smoothTerrainGrid(tileGrid, Math.min(...GROUND_WIDTHS)).values;
  const heightGrid = {
    ...tileGrid,
    values: tileGrid.values.map((height, index) =>
      cityDistances[index] === 0 && Number.isFinite(height) ? (cityLand[index] ?? Number.NaN) : height,
    ),
  };
  const { hills } = fitGaussianHills({
    bands: GROUND_ERROR_BANDS,
    center: [centre.x, centre.z],
    falloff: GROUND_FALLOFF,
    getHeight: (x, z) =>
      heightGrid.values[
        Math.round((z - heightGrid.originZ) / GROUND_STEP) * size + Math.round((x - heightGrid.originX) / GROUND_STEP)
      ] ?? Number.NaN,
    radius: half,
    step: GROUND_STEP,
    widths: GROUND_WIDTHS,
  });
  const detailSamples = selectBarSamples(computeTerrainDetail(naturalGrid, GROUND_STEP));
  const gate = roundFitted(computeRootMeanSquare(detailSamples));
  const getHillsHeight = createGaussianHillsHeight(hills);
  const hillMisses = computeMisses(heightGrid, getHillsHeight);
  const plateaus = fitTerrainPlateaus(hillMisses);
  const cliffs = fitTerrainCliffs(plateaus.remainder);
  const { features: ridges, remainder } = fitTerrainRidges(cliffs.remainder);
  const features = [...plateaus.features, ...cliffs.features, ...ridges];
  const fade = {
    ...fitTerrainResidualFade(remainder, GROUND_FADE_CELL_SIZE, gate),
    clearings: footprints.map(({ radius, x, z }) => ({ falloff: GROUND_FADE_CELL_SIZE, radius, x, z })),
  };
  const getFadeWeight = (x: number, z: number): number => sampleTerrainResidualFade(fade, x, z);
  const fittedResidual = { ...fitTerrainResidual(remainder, getFadeWeight), fade };
  const getFeaturedHeight = createTerrainShapeHeight({ ...hills, features });
  const unfadedMisses = computeMisses(naturalGrid, getFeaturedHeight);
  const barMisses = selectBarSamples(unfadedMisses);
  // The residual is drawn no stronger than the gate leaves room for over the ground it is drawn on, its amplitude
  // Rounded down so the centimetre kept never carries the ground past the gate
  const getFittedHeight = createTerrainShapeHeight({ ...hills, features, residual: fittedResidual });
  const fittedHeights = mapTerrainResidualGrid(naturalGrid, (x, z, height) =>
    Number.isFinite(height) ? getFittedHeight(x, z) - getFeaturedHeight(x, z) : Number.NaN,
  );
  const residualShare = getTerrainResidualShare([...barMisses], [...selectBarSamples(fittedHeights)], gate);
  const residual =
    residualShare < 1
      ? {
          ...fittedResidual,
          amplitude:
            Math.floor(fittedResidual.amplitude * residualShare * 10 ** FITTED_DECIMALS) / 10 ** FITTED_DECIMALS,
        }
      : fittedResidual;
  const getGroundHeight = createTerrainShapeHeight({ ...hills, features, residual });
  const groundMisses = computeMisses(naturalGrid, getGroundHeight);
  // The composed ground against the tiles inside the cities, their tiers and walls among them
  const cityMisses = mapTerrainResidualGrid(tileGrid, (x, z, height) =>
    getCityDistance(x, z) === 0 ? getGroundHeight(x, z) - height : Number.NaN,
  ).values.filter((sample) => Number.isFinite(sample));
  const drawnResidual = mapTerrainResidualGrid(heightGrid, (x, z, height) =>
    Number.isFinite(height) ? getGroundHeight(x, z) - getFeaturedHeight(x, z) : Number.NaN,
  );
  const fadedRemainder = mapTerrainResidualGrid(remainder, (x, z, value) => getFadeWeight(x, z) * value);
  const octaveScales = Array.from({ length: residual.octaves }, (_value, octave) => residual.scale / 2 ** octave);
  const fadeWeights = mapTerrainResidualGrid(heightGrid, (x, z, height) =>
    Number.isFinite(height) ? getFadeWeight(x, z) : Number.NaN,
  );
  const bar = roundFitted(computeRootMeanSquare(barMisses));
  const isHeld = bar <= gate;
  const getBandsReport = (
    grid: TerrainResidualGrid,
    compute: (values: readonly number[]) => number,
    unit: string,
  ): string =>
    GROUND_ERROR_BANDS.map((within) => {
      const values = mapTerrainResidualGrid(grid, (x, z, value) =>
        getCentreDistance(x, z) < within ? value : Number.NaN,
      ).values.filter((sample) => Number.isFinite(sample));
      // A band no sample reaches has nothing to measure, so it is said in words rather than averaged over none
      if (values.length === 0) return `no samples within ${within}`;
      return `${roundFitted(compute([...values]))}${unit} within ${within}`;
    }).join(", ");
  const ground: RegionGround = { ...hills, features, ...computeGroundBounds(heightGrid.values), residual };
  // The reader parses the ground against its schema, which refuses a value JSON cannot hold, such as a NaN written out
  // As null, so a ground the reader would refuse throws here, before anything is published
  regionGroundSchema.parse(ground);
  const getShareReport = (checkIsCounted: (weight: number) => boolean): string =>
    `${roundFitted((100 * fade.weights.filter((weight) => checkIsCounted(weight)).length) / fade.weights.length)}%`;
  return {
    build: {
      notes: [
        cityMisses.length === 0
          ? `${key}: no city area inside its ground`
          : `${key}: the city areas fitted as the land they stand on, ${cityAreas.map(({ code }) => code).join(", ")}; inside them the composed ground stands ${roundFitted(computeMean([...cityMisses]))} metres over the tiles on the mean, ${roundFitted(computeRootMeanSquare([...cityMisses]))} RMS`,
        `${key}: a gate of ${gate} metres, the RMS of its own detail finer than ${GROUND_STEP} metres over ${detailSamples.length} samples`,
        `${key}: the bar, its hills and features ${bar} metres over its own ground against the gate's ${gate}, ${isHeld ? "held" : "missed, refused"}`,
        `${key}: ${hills.hills.length} hills, ${getBandsReport(computeMisses(naturalGrid, getHillsHeight), computeRootMeanSquare, " metres")} from its centre`,
        `${key}: ${plateaus.features.length} plateaus, ${cliffs.features.length} cliffs and ${ridges.length} ridges, a residual of ${residual.amplitude} metres at a ${residual.scale} metre scale${residualShare < 1 ? `, held down from ${fittedResidual.amplitude} to the room its gate leaves` : ""}`,
        `${key}: the residual's fade over ${fade.weights.length} cells of ${GROUND_FADE_CELL_SIZE} metres, ${getShareReport((weight) => weight === 0)} at none, ${getShareReport((weight) => weight > 0 && weight < 1)} between and ${getShareReport((weight) => weight === 1)} at one, its mean weight ${getBandsReport(fadeWeights, computeMean, "")}`,
        `${key}: composed ${getBandsReport(groundMisses, computeRootMeanSquare, " metres")}, ${roundFitted(computeRootMeanSquare(groundMisses.values))} over its samples and ${roundFitted(computeRootMeanSquare(unfadedMisses.values))} without its residual`,
        `${key}: places cleared of the residual, ${footprints
          .map(({ id: placeId, radius, source: radiusSource, x, z }) => {
            // A place outside the piece's own outline stands on another area's ground, which this piece's hills only
            // Extrapolate past their edge, so it is not read against the tiles
            if (!checkIsInside(x, z)) return `${placeId} ${radius} metres from ${radiusSource}, outside its ground`;
            const tileHeight = getGameHeight(originX + x, originZ - z) - originY;
            // A place on another region's tiles, as Windrise's oak is inside Mondstadt's extent, has no tile here to
            // Stand over
            const overTiles = Number.isFinite(tileHeight)
              ? ` and its ground ${roundFitted(getGroundHeight(x, z) - tileHeight)} metres over the tiles'`
              : "";
            return `${placeId} ${radius} metres from ${radiusSource}, its residual ${roundFitted(getGroundHeight(x, z) - getFeaturedHeight(x, z))} metres${overTiles}`;
          })
          .join(", ")}`,
        `${key}: the residual's power by octave against the faded leftover's, as the change over its scale, ${octaveScales.map((scale) => `${roundFitted(computeLagDifference(drawnResidual, scale))} against ${roundFitted(computeLagDifference(fadedRemainder, scale))} metres at ${scale}`).join(", ")}`,
      ],
      objects: isHeld ? { [key]: ground } : {},
    },
    isHeld,
    key,
    measure: { gate, ground, samples: toGroundPieceSamples(naturalGrid) },
    sampleCount,
  };
};
