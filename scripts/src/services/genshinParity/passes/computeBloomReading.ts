import { getPixelDisplayColor } from "#src/services/genshinParity/sky/getPixelDisplayColor";
import { toLab } from "#src/services/shared/toLab";
import { toXyz } from "#src/services/shared/toXyz";

// The bloom's reading over the pixels the scene's light glows on (`computeBloomRegion`): the mean CIELab distance from
// The reference of our frame with the bloom drawn, less the same for our frame with it off. Negative where the drawn
// Bloom reads closer, which is where the bloom closes; Infinity where the reference shows no light to read
export const computeBloomReading = (
  reference: Buffer,
  bloomedFrame: Buffer,
  unbloomedFrame: Buffer,
  region: Uint8Array,
): number => {
  let bloomedSum = 0;
  let unbloomedSum = 0;
  let count = 0;
  for (const [pixel, isRead] of region.entries()) {
    if (!isRead) continue;
    count++;
    const referenceLab = toLab(toXyz(getPixelDisplayColor(reference, pixel)));
    const bloomedLab = toLab(toXyz(getPixelDisplayColor(bloomedFrame, pixel)));
    const unbloomedLab = toLab(toXyz(getPixelDisplayColor(unbloomedFrame, pixel)));
    bloomedSum += Math.hypot(...referenceLab.map((value, axis) => value - (bloomedLab[axis] ?? 0)));
    unbloomedSum += Math.hypot(...referenceLab.map((value, axis) => value - (unbloomedLab[axis] ?? 0)));
  }
  return count === 0 ? Infinity : (bloomedSum - unbloomedSum) / count;
};
