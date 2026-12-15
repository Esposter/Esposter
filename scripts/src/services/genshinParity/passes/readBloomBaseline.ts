import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { BloomBaseline } from "#src/models/genshinParity/passes/BloomBaseline";
import type { BloomResize } from "#src/models/genshinParity/passes/BloomResize";

import { DISPLAY_WIDTH } from "#src/services/genshinParity/passes/constants";
import { readOurFrame } from "#src/services/genshinParity/passes/readOurFrame";
import { readPageWidth } from "#src/services/genshinParity/passes/readPageWidth";
import { readRawRgb } from "#src/services/genshinParity/shared/readRawRgb";

// The frame of a reference's screen without the bloom, and the reference at the display width: the two sides every
// Structure of the bloom is read against. Both go through one resize under `source`, so neither side is read sharper
export const readBloomBaseline = async (
  referenceId: string,
  component: DerivedAssetComponent,
  resize: BloomResize,
  pageRoot?: string,
): Promise<BloomBaseline> => {
  const pageWidth = await readPageWidth(referenceId, resize);
  const { frame, height, image } = await readOurFrame(
    referenceId,
    component,
    { isBloomed: false },
    pageRoot,
    pageWidth,
  );
  return { height, reference: await readRawRgb(image, DISPLAY_WIDTH, height), unbloomed: frame };
};
