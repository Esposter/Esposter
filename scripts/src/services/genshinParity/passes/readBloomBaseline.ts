import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { BloomBaseline } from "#src/models/genshinParity/passes/BloomBaseline";
import type { BloomResize } from "#src/models/genshinParity/passes/BloomResize";

import { computeBloomRegion } from "#src/services/genshinParity/passes/computeBloomRegion";
import { DISPLAY_WIDTH } from "#src/services/genshinParity/passes/constants";
import { getDisplayScoredMask } from "#src/services/genshinParity/passes/getDisplayScoredMask";
import { readOurFrame } from "#src/services/genshinParity/passes/readOurFrame";
import { readPageWidth } from "#src/services/genshinParity/passes/readPageWidth";
import { getReference } from "#src/services/genshinParity/shared/getReference";
import { getReferencePath } from "#src/services/genshinParity/shared/getReferencePath";
import { readRawRgb } from "#src/services/genshinParity/shared/readRawRgb";
import sharp from "sharp";

// The frame of a reference's screen without the bloom, and the reference at the display width: the two sides every
// Structure of the bloom is read against. Both go through one resize under `source`, so neither side is read sharper
export const readBloomBaseline = async (
  referenceId: string,
  component: DerivedAssetComponent,
  resize: BloomResize,
  pageRoot?: string,
): Promise<BloomBaseline> => {
  const pageWidth = await readPageWidth(referenceId, resize);
  const { width: referenceWidth } = await sharp(await getReferencePath(referenceId)).metadata();
  const { frame, height, image } = await readOurFrame(
    referenceId,
    component,
    { isBloomed: false },
    pageRoot,
    pageWidth,
  );
  const reference = await readRawRgb(image, DISPLAY_WIDTH, height);
  const scored = getDisplayScoredMask(getReference(referenceId).region, referenceWidth, height);
  return { reference, region: computeBloomRegion(reference, scored, DISPLAY_WIDTH, height), unbloomed: frame };
};
