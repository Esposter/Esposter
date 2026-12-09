import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import sharp from "sharp";

export interface SceneDifference {
  // The share of pixels that differ in any channel, in percent
  differingPixelPercent: number;
  // The mean difference over every channel, in percent of full scale
  meanAbsPercent: number;
}

// How far one capture of a scene differs from another: the mean difference over every colour channel, and the share of
// Pixels that differ at all. Both are zero for two captures of the same frame
export const readSceneDifference = async (basePath: string, currentPath: string): Promise<SceneDifference> => {
  const read = (path: string) => sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [base, current] = await Promise.all([read(basePath), read(currentPath)]);
  const { height, width } = base.info;
  if (current.info.height !== height || current.info.width !== width)
    throw new InvalidOperationError(Operation.Read, currentPath, "a different size from its baseline");
  const channels = 4;
  const pixelCount = width * height;
  let channelDifference = 0;
  let differingPixelCount = 0;
  for (let pixel = 0; pixel < pixelCount; pixel++) {
    let isDiffering = false;
    for (let channel = 0; channel < 3; channel++) {
      const index = pixel * channels + channel;
      const difference = Math.abs(takeOne(base.data, index) - takeOne(current.data, index));
      channelDifference += difference;
      if (difference > 0) isDiffering = true;
    }
    if (isDiffering) differingPixelCount++;
  }
  return {
    differingPixelPercent: (differingPixelCount / pixelCount) * 100,
    meanAbsPercent: (channelDifference / (pixelCount * 3 * 255)) * 100,
  };
};
