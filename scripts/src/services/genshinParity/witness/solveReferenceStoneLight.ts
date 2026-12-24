import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { StoneLightSample } from "#src/models/genshinParity/witness/StoneLightSample";
import type { StoneLight } from "genshin-engine";
import type { Matrix3 } from "three";

import { readReferenceStoneSamples } from "#src/services/genshinParity/witness/readReferenceStoneSamples";
import { solveStoneLight } from "#src/services/genshinParity/witness/solveStoneLight";
import { ID_SEPARATOR } from "@esposter/shared";

// One hour's stone light solved as the game's deferred pass casts it (`solveStoneLight`), over its stone's samples in
// Every reference given under the scene's own haze (`readReferenceStoneSamples`). Every reference is to be of one hour,
// Whose scene draws one light through one white balance. Each reference's bins are kept apart from the others', since
// Two cameras show one part's face in different colours of haze. With `isSelf` it is solved against the exports as the
// Scene draws them under its own light, which should hand that light back if the solve models the renderer. Its
// Darkening with height is held at the rate given
export const solveReferenceStoneLight = async (
  referenceIds: readonly string[],
  witness: DerivedAssetComponent,
  isSelf = false,
  heightDarkening = 0,
): Promise<{ count: number; deviation: number; light: StoneLight; residual: number }> => {
  const hourSamples: StoneLightSample[] = [];
  let hourWhiteBalance: Matrix3 | undefined;
  for (const referenceId of referenceIds) {
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: each reference's page closes before the
       next opens */
    const { samples, whiteBalance } = await readReferenceStoneSamples(referenceId, witness, { isSelf });
    for (const sample of samples) hourSamples.push({ ...sample, bin: `${referenceId}${ID_SEPARATOR}${sample.bin}` });
    hourWhiteBalance ??= whiteBalance;
  }
  return solveStoneLight(hourSamples, hourWhiteBalance, heightDarkening);
};
