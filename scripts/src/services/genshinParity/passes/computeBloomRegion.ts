import { checkIsAboveBloomThreshold } from "#src/services/genshinParity/passes/checkIsAboveBloomThreshold";
import { BLOOM_REACH_PIXELS } from "#src/services/genshinParity/passes/constants";
import { dilateMask } from "#src/services/recreation/image/dilateMask";

// The scored pixels within BLOOM_REACH_PIXELS of a scored one the bloom's prefilter takes, as a mask of ones and zeros:
// Where the scene's own light glows. An interface's white, a button or a build string outside the scored region, is no
// Light of the scene's, so neither it nor what lies around it is read
export const computeBloomRegion = (
  reference: Buffer,
  scored: Uint8Array,
  width: number,
  height: number,
): Uint8Array => {
  const lights = scored.map((isScored, pixel) =>
    Number(isScored === 1 && checkIsAboveBloomThreshold(reference, pixel)),
  );
  return dilateMask(lights, width, height, BLOOM_REACH_PIXELS).map(
    (isReached, pixel) => isReached * (scored[pixel] ?? 0),
  );
};
