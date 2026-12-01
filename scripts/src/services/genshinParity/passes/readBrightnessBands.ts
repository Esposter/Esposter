import type { BrightnessBandReading } from "#src/models/genshinParity/passes/BrightnessBandReading";
import type { ParityReference } from "#src/models/genshinParity/shared/ParityReference";

import { computeBrightnessBands } from "#src/services/genshinParity/passes/computeBrightnessBands";
import { DISPLAY_WIDTH } from "#src/services/genshinParity/passes/constants";
import { checkIsScoredPixel } from "#src/services/genshinParity/shared/checkIsScoredPixel";
import { fetchReferences } from "#src/services/genshinParity/shared/fetchReferences";
import { getReferencePath } from "#src/services/genshinParity/shared/getReferencePath";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";
import { readRawRgb } from "#src/services/genshinParity/shared/readRawRgb";
import { readReferenceImage } from "#src/services/genshinParity/shared/readReferenceImage";
import { shootScreen } from "#src/services/genshinParity/shared/shootScreen";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { readFile } from "node:fs/promises";
import sharp from "sharp";

// The pixels of the display frame inside the reference's scored region, the region scaled to the display width, or all
// Of them where the reference names none
const getScoredMask = (
  region: ParityReference["region"],
  referenceWidth: number,
  displayHeight: number,
): Uint8Array => {
  if (!region) return new Uint8Array(DISPLAY_WIDTH * displayHeight).fill(1);
  return Uint8Array.from({ length: DISPLAY_WIDTH * displayHeight }, (_value, pixel) =>
    Number(checkIsScoredPixel(region, referenceWidth, pixel, DISPLAY_WIDTH)),
  );
};

// A reference's brightness bands with the bloom drawn off: our frame of its screen at the reference's own size, as
// `compare` shoots it (its props, variant and window), with `isBloomed` forced off, against the reference, both resized
// Down to the display width by the same kernel, so neither side is read sharper. Its bands are read over the
// Reference's scored region
export const readBrightnessBands = async (referenceId: string, pageRoot?: string): Promise<BrightnessBandReading[]> => {
  await fetchReferences();
  const reference = ParityReferenceMap[referenceId];
  if (!reference) throw new InvalidOperationError(Operation.Read, referenceId, "not a reference");
  const referencePath = await getReferencePath(referenceId);
  const { height, width } = await sharp(referencePath).metadata();
  const [shotPath = ""] = await shootScreen({
    height,
    pageRoot,
    pointer: reference.pointer,
    props: { ...reference.props, isBloomed: false },
    screen: reference.screen,
    variant: reference.variant,
    width,
    windowLeft: reference.windowLeft,
  });
  const displayHeight = Math.round((DISPLAY_WIDTH * height) / width);
  // The reference is read at its own size first, as `openWitnessPage` reads it, and the one resize below takes both
  // Sides down
  const image = await readReferenceImage(referencePath, width, height);
  const readOursRgb = async () => {
    const shot = await readFile(shotPath);
    return readRawRgb(shot, DISPLAY_WIDTH, displayHeight);
  };
  const [referenceRgb, oursRgb] = await Promise.all([readRawRgb(image, DISPLAY_WIDTH, displayHeight), readOursRgb()]);
  return computeBrightnessBands(
    referenceRgb,
    oursRgb,
    DISPLAY_WIDTH,
    displayHeight,
    getScoredMask(reference.region, width, displayHeight),
  );
};
