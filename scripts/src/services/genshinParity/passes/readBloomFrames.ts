import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { BloomBaseline } from "#src/models/genshinParity/passes/BloomBaseline";

import { BLOOM_RESIZE } from "#src/services/genshinParity/passes/constants";
import { readBloomBaseline } from "#src/services/genshinParity/passes/readBloomBaseline";
import { readBloomedFrame } from "#src/services/genshinParity/passes/readBloomedFrame";
import { GENSHIN_BLOOM_STRUCTURE } from "genshin-engine";

// The bloom's two frames of a reference at the display width, drawn with the engine's own structure and the pass's
// Measure (`BLOOM_RESIZE`): ours with the game's bloom drawn and with it off, the one prop the bloom reading varies,
// And the reference's own pixels at the same size with the ones its light glows on
export const readBloomFrames = async (
  referenceId: string,
  component: DerivedAssetComponent,
  pageRoot?: string,
): Promise<{ bloomed: Buffer } & BloomBaseline> => {
  const baseline = await readBloomBaseline(referenceId, component, BLOOM_RESIZE, pageRoot);
  const bloomed = await readBloomedFrame(referenceId, component, BLOOM_RESIZE, GENSHIN_BLOOM_STRUCTURE, pageRoot);
  return { bloomed, ...baseline };
};
