import { MAX_BYTE } from "#src/constants";

const CONTRAST_PIVOT = 0.5;
// One channel pushed toward its grey or away from it by the saturation, spread about the middle by the contrast,
// Then tinted, and stored as a byte
export const toGradedByte = (
  channel: number,
  luminance: number,
  saturation: number,
  contrast: number,
  tint: number,
): number => {
  const graded = (luminance + (channel - luminance) * saturation - CONTRAST_PIVOT) * contrast + CONTRAST_PIVOT + tint;
  return Math.round(Math.min(Math.max(graded, 0), 1) * MAX_BYTE);
};
