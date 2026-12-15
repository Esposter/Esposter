import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { BloomResize } from "#src/models/genshinParity/passes/BloomResize";
import type { GameBloomStructure } from "genshin-engine";

import { readOurFrame } from "#src/services/genshinParity/passes/readOurFrame";
import { readPageWidth } from "#src/services/genshinParity/passes/readPageWidth";

// Our frame of a reference's screen with the game's bloom drawn in the given structure, at the same width the baseline
// Is
export const readBloomedFrame = async (
  referenceId: string,
  component: DerivedAssetComponent,
  resize: BloomResize,
  structure: GameBloomStructure,
  pageRoot?: string,
): Promise<Buffer> => {
  const pageWidth = await readPageWidth(referenceId, resize);
  const { frame } = await readOurFrame(
    referenceId,
    component,
    { bloomStructure: structure, isBloomed: undefined },
    pageRoot,
    pageWidth,
  );
  return frame;
};
