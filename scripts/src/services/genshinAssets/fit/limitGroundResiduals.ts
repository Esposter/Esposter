import type { ComposedRegion } from "#src/models/genshinAssets/fit/ComposedRegion";
import type { GroundPieceFit } from "#src/models/genshinAssets/fit/GroundPieceFit";
import type { RegionGround } from "genshin-world";

import { checkComposedGroundPieces } from "#src/services/genshinAssets/fit/checkComposedGroundPieces";
import { createComposedGroundHeight } from "#src/services/genshinAssets/fit/createComposedGroundHeight";
import { getTerrainResidualShare } from "#src/services/genshinAssets/fit/getTerrainResidualShare";
import { FITTED_DECIMALS } from "#src/services/genshinAssets/shared/constants";

// The amplitude's rounding, always down, so the centimetre kept never carries a ground past its gate
const AMPLITUDE_UNITS = 10 ** FITTED_DECIMALS;
// The held pieces of a region whose residual carries them past their gate, each with that residual held down to the
// Room the gate leaves. A residual is noise laid over a ground that holds its gate alone, and once the region is
// Composed it can carry the ground past it. The room is read where the composed bar is, over the piece's samples with
// Its neighbours laid beside it, since the seams they share take some of it. Each piece's build is what the limit
// Changes alone, to be merged over the one it was fitted with. A piece whose hills and features miss composed as well
// Is left out, as its residual is not what refuses it
export const limitGroundResiduals = (
  base: [RegionGround, ...RegionGround[]],
  region: ComposedRegion,
  held: readonly GroundPieceFit[],
): GroundPieceFit[] => {
  const getComposedHeight = createComposedGroundHeight(base, region, held);
  const missed = checkComposedGroundPieces(base, region, held, getComposedHeight).filter(({ isHeld }) => !isHeld);
  if (missed.length === 0) return [];

  return missed.flatMap(({ fit }) => {
    const { key, measure } = fit;
    const residual = measure?.ground.residual;
    if (!measure || !residual) return [];

    const withAmplitude = (amplitude: number): GroundPieceFit => {
      const ground = { ...measure.ground, residual: { ...residual, amplitude } };
      return {
        ...fit,
        build: {
          notes: [
            `${key}: its residual held down from ${residual.amplitude} to ${amplitude} metres, the room its gate leaves once composed`,
          ],
          objects: { [key]: ground },
        },
        measure: { ...measure, ground },
      };
    };
    const bareFit = withAmplitude(0);
    const getBareHeight = createComposedGroundHeight(
      base,
      region,
      held.map((other) => (other === fit ? bareFit : other)),
    );
    const bareHeights = measure.samples.map(({ x, z }) => getBareHeight(x, z));
    const share = getTerrainResidualShare(
      measure.samples.map(({ height }, index) => height - (bareHeights[index] ?? 0)),
      measure.samples.map(({ x, z }, index) => getComposedHeight(x, z) - (bareHeights[index] ?? 0)),
      measure.gate,
    );
    return share < 1 ? [withAmplitude(Math.floor(residual.amplitude * share * AMPLITUDE_UNITS) / AMPLITUDE_UNITS)] : [];
  });
};
